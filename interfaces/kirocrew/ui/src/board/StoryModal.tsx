/**
 * Jira-style story detail modal: full beads attributes (description, status,
 * comments - with a markdown write/preview composer), plus the pipeline
 * timeline grouped by Job (a board column/phase) containing its Tasks, each
 * expandable to its own log: what the agent replied for that attempt, or why
 * its turn failed, read from the engine's turns.jsonl (``TaskRunResultPanel``
 * below). Opens as a centered
 * modal, not a side drawer - there's a lot to show at once (description +
 * comments + a multi-task timeline), and a drawer makes that cramped.
 */
import { useMemo, useRef, useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, ChevronDown, ChevronRight, Eye, Pencil, Send, HelpCircle, Check, AlertTriangle, Loader2, RefreshCw } from 'lucide-react'
import { Badge } from '../host/ui'
import MarkdownRenderer from '../host/MarkdownRenderer'
import ErrorNotice from '../host/ErrorNotice'
import DagView from '../host/DagView'
import PlayPause from './PlayPause'
import StoryChats from './StoryChats'
import { boardApi, type BoardStory, type RunRecord, type PhaseDef, type BeadsComment, type StoryDetail } from './boardApi'
import { findPendingOpenQuestions, formatAnswers, type ParsedQuestion } from './openQuestions'
import { parseSpec, composeSpec } from './specFields'
import { needsHuman, NEEDS_HUMAN_LABEL_KEY } from './needsHuman'
import type { PipelineGraph } from './boardApi'
import { epicAccent } from './epicColor'
import LogViewer from './LogViewer'
import PlanDocs from './PlanDocs'
import RestartMenu from './RestartMenu'
import { i18nT } from '../host/i18n'

const POLL_MS = 3000

// Phase keys that existed before phases.py merged ideate..retro into one
// "pipeline" job - a story whose history predates that merge still has
// entries tagged with these, and they all belong to today's single
// "pipeline" job. "review"/"done" were never split out of anything, so
// they're left alone.
const LEGACY_PIPELINE_PHASES = new Set([
  'grooming', 'planning', 'plan_review', 'approval', 'implementation', 'verification', 'pr',
])
function normalizeLegacyPhaseKey(phase: string): string {
  return LEGACY_PIPELINE_PHASES.has(phase) ? 'pipeline' : phase
}

function statusVariant(status: string): 'ok' | 'err' | 'warn' | 'aim' | 'muted' {
  if (status === 'passed' || status === 'completed') return 'ok'
  if (status === 'failed') return 'err'
  if (status === 'gate_failed') return 'warn'
  if (status === 'running') return 'aim'
  return 'muted'
}

/** The pipeline folded into SDLC stages: pick one to see only its steps, with a done/total count and a status dot. */
function StageBar({ stages, statusOf, selected, onSelect }: {
  stages: { key: string; label: string; steps: string[] }[]; statusOf: (key: string) => string; selected: string; onSelect: (key: string) => void
}) {
  const dot = (steps: string[]) => {
    const all = steps.map(statusOf)
    if (all.some(x => x === 'failed')) return 'bg-danger'
    if (all.some(x => x === 'gate_failed' || x === 'needs_human')) return 'bg-warn'
    if (all.some(x => x === 'in_progress' || x === 'running')) return 'bg-accent animate-pulse'
    if (all.every(x => x === 'passed')) return 'bg-ok'
    return 'bg-muted/50'
  }
  const chip = (on: boolean) => `flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${on ? 'border-accent bg-accent/10 text-accent' : 'border-border text-muted hover:text-text'}`
  return (
    <div className="mb-2 flex flex-wrap items-center gap-1.5" data-testid="board-stage-bar">
      <button type="button" onClick={() => onSelect('all')} className={chip(selected === 'all')} data-testid="board-stage-all">{i18nT('apps.board.stage_all')}</button>
      {stages.map(st => {
        const done = st.steps.filter(k => statusOf(k) === 'passed').length
        return (
          <button key={st.key} type="button" onClick={() => onSelect(st.key)} className={chip(selected === st.key)} data-testid={`board-stage-${st.key}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${dot(st.steps)}`} />
            {st.label} <span className="opacity-70">{done}/{st.steps.length}</span>
          </button>
        )
      })}
    </div>
  )
}

/** One tab per try of the selected step (plus "All tries"), each with its own outcome, so retries read apart. */
function TryTabs({ entries, all, selectedIteration, onSelect, onAll }: {
  entries: RunRecord[]; all: boolean; selectedIteration: number | null; onSelect: (iteration: number) => void; onAll: () => void
}) {
  if (entries.length === 0) return null
  const tab = (on: boolean) => `flex cursor-pointer items-center gap-1.5 border-b-2 px-3 py-1.5 text-[12px] transition-colors ${on ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'}`
  return (
    <div className="flex items-end gap-0.5 overflow-x-auto border-b border-border" role="tablist" data-testid="board-try-tabs">
      {entries.length > 1 && (
        <button type="button" role="tab" aria-selected={all} onClick={onAll} className={tab(all)} data-testid="board-try-all">
          {i18nT('apps.board.try_all')}
        </button>
      )}
      {entries.map(e => (
        <button key={e.iteration} type="button" role="tab" aria-selected={!all && e.iteration === selectedIteration} onClick={() => onSelect(e.iteration)}
          className={tab(!all && e.iteration === selectedIteration)} data-testid={`board-try-${e.iteration}`}>
          {i18nT('apps.board.attempt_try', { n: e.iteration + 1 })}
          <Badge variant={statusVariant(e.status)} className="text-[9px]">{e.status}</Badge>
        </button>
      ))}
    </div>
  )
}

/** Maps a board RunRecord status onto the vocabulary DagView/PhasedView
 *  already speak (the same one Task Runner's own task_details carry), so
 *  a job's tasks render with the identical dots/colors/icons a native
 *  Task Runner run would use - not a second status language. */
function toTaskRunnerStatus(status: string | undefined): string {
  if (!status) return 'pending'
  if (status === 'running') return 'in_progress'
  if (status === 'gate_failed') return 'failed'
  if (status === 'completed') return 'passed' // the views' own word for a finished task (drawn green)
  return status
}

const SPLIT_KEY = 'team-rocket.graph-split'
const SPLIT_MIN = 20
const SPLIT_MAX = 80

type JobViewMode = 'dag' | 'logs'

// A literal map, not `i18nT(\`apps.board.view_${v}\`)`: a key built by
// template interpolation is invisible to the catalog's static dead-key/
// dynamic-key scanners (they see a template, not the three real strings it
// can resolve to) - this is what "UPDATE_ERROR_KEYS" in AboutPanel.tsx and
// "STATUS_LABEL_KEY" in McpToolsPanel.tsx do for the same reason.
const VIEW_LABEL_KEY: Record<JobViewMode, string> = {
  dag: 'apps.board.view_dag',
  logs: 'apps.board.view_logs',
}

/** A job (board column/phase) grouping its tasks two ways at once: the
 * structural view (DAG or Phased, reusing the exact same components the
 * Task Runner "Tasks" tab renders - just fed this job's own task list
 * instead of a whole project's) for "what does this job look like", and
 * the flat attempt log below for "what actually happened, including every
 * retry" - a looping job like Verification can run `confirm` several times
 * and the structural view only ever shows its LATEST attempt per task. */
function JobGroup({ storyId, phase, phaseLabel, taskKeys, graph, entries, storyPhase }: {
  storyId: string; phase: string; phaseLabel: string; taskKeys: string[]; graph?: PipelineGraph | null; entries: RunRecord[]
  // Only meaningful for the "pipeline" job (see dagNodes/dagEdges below):
  // the STORY's own current phase, to draw the "Review" branch node with a
  // status that reflects where this particular story actually is, not just
  // a static diagram.
  storyPhase?: string | null
}) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<JobViewMode>('dag')
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  // Graph | log split: how much of the width the graph gets (default half), dragged with the bar between them.
  const splitRef = useRef<HTMLDivElement>(null)
  const [dagPct, setDagPct] = useState<number>(() => {
    const n = Number(localStorage.getItem(SPLIT_KEY))
    return n >= SPLIT_MIN && n <= SPLIT_MAX ? n : 50
  })
  const beginSplit = (e: React.PointerEvent) => {
    e.preventDefault()
    const box = splitRef.current
    if (!box) return
    const { left, width } = box.getBoundingClientRect()
    let latest = dagPct
    const onMove = (ev: PointerEvent) => {
      latest = Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, ((ev.clientX - left) / width) * 100))
      setDagPct(latest)
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      localStorage.setItem(SPLIT_KEY, String(Math.round(latest)))
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }
  // null = "latest attempt of the selected task" - reset whenever the
  // selected TASK changes (a fresh task's own latest attempt, not whatever
  // iteration number happened to be selected on the last task).
  const [selectedIteration, setSelectedIteration] = useState<number | null>(null)

  // taskKeys comes from the job's OWN definition (/api/board/phases), so a
  // not-yet-run task still shows up as a "pending" node - entries only
  // exist once a task has actually run at least once.
  const keys = taskKeys.length ? taskKeys : [...new Set(entries.map(e => e.task_key))]

  const latestByKey = useMemo(() => {
    const map = new Map<string, RunRecord>()
    for (const e of entries) map.set(e.task_key, e) // chronological: last write wins
    return map
  }, [entries]);

  const attemptsByKey = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of entries) map.set(e.task_key, (map.get(e.task_key) ?? 0) + 1)
    return map
  }, [entries]);

  const effectiveKey = selectedKey
    ?? keys.find(k => latestByKey.get(k)?.status === 'running')
    ?? [...keys].reverse().find(k => latestByKey.has(k))
    ?? keys[0];

  const selectKey = (key: string | null) => { setSelectedKey(key); setSelectedIteration(null); setAllTries(false) }

  const entriesForKey = useMemo(
    () => entries.filter(e => e.task_key === effectiveKey).sort((a, b) => a.iteration - b.iteration),
    [entries, effectiveKey],
  );
  const [allTries, setAllTries] = useState(false)
  const selectedEntry = selectedIteration !== null
    ? entriesForKey.find(e => e.iteration === selectedIteration) ?? entriesForKey[entriesForKey.length - 1]
    : entriesForKey[entriesForKey.length - 1];

  // The graph comes from the pipeline definition (core/pipeline.json): steps follow the one before them unless
  // `depends_on` says otherwise (the three amigo reviews fan out from grapes and join at amigos-answer), and
  // `extra` nodes are the PR review round, which the engine does not run as steps yet.
  const g = phase === 'pipeline' ? graph : null
  const extras = g?.extra ?? []
  const nodeKeys = [...keys, ...extras]
  const idOf = (key: string) => (keys.includes(key) ? String(keys.indexOf(key) + 1) : `x:${key}`)
  const keyOfId = (id: string) => (id.startsWith('x:') ? id.slice(2) : keys[Number(id) - 1] ?? null)
  const labelOf = (key: string) => g?.labels?.[key] ?? key
  const stages = g?.stages ?? []
  const [stage, setStage] = useState<string>('all')
  const inStage = (key: string) => stage === 'all' || (stages.find(st => st.key === stage)?.steps.includes(key) ?? true)
  const statusOfKey = (key: string) => (extras.includes(key) ? 'pending' : toTaskRunnerStatus(latestByKey.get(key)?.status))
  const dagNodes = nodeKeys.filter(inStage).map(key => ({ id: idOf(key), title: labelOf(key), status: statusOfKey(key) }))
  const dagEdges: { from: string; to: string; style?: 'loop'; label?: string }[] = []
  nodeKeys.forEach((key, i) => {
    if (!inStage(key)) return
    const preds = g?.depends_on[key] ?? (i > 0 && i < keys.length ? [keys[i - 1]] : [])
    for (const p of preds) if (inStage(p)) dagEdges.push({ from: idOf(p), to: idOf(key) })
  })

  // The "pipeline" job's own task list is strictly sequential (see
  // phases.py's module docstring) - it has no branch, so this DAG would
  // otherwise read as a closed loop with no way back, which is exactly
  // what a reviewer asking for changes should NOT be. The actual loop-back
  // (engine.resume_pipeline_at / resume_pipeline_from_start) is triggered
  // from the Review phase, a SEPARATE job with no tasks of its own, not a
  // dependency edge inside this one - so it is drawn here as two virtual
  // branch nodes off a "Review" node, not as a real edge back into the
  // already-laid-out implement/ideate nodes (seeDagView's own note on why
  // that would create a real cycle).
  // confirm's own gate genuinely loops back to verify on a failed gate
  // (engine.py: Task.loop_back_to, capped) - a REAL cycle, unlike the
  // Review branch below, so it can't be drawn as another forward edge to a
  // virtual node; it has to be DagView's own loopAnnotations (a decorative
  // curve over the already-laid-out positions, never fed into the layering
  // algorithm - see that prop's own comment on why).
  const loopAnnotations = g?.loops.length ? g.loops.filter(l => inStage(l.from) && inStage(l.to)).map(l => ({ from: idOf(l.from), to: idOf(l.to), label: l.label })) : undefined;

  if (phase === 'pipeline' && keys.length > 0 && stage === 'all') { // the loop-back branch hangs off the last step: only in the whole-pipeline view
    const reviewStatus = storyPhase === 'done' ? 'passed' : storyPhase === 'review' ? 'in_progress' : 'pending'
    dagNodes.push(
      { id: 'review', title: i18nT('apps.board.dag_review_node'), status: reviewStatus },
      { id: 'loop-implement', title: i18nT('apps.board.loop_to_implementation'), status: 'pending' },
      { id: 'loop-plan', title: i18nT('apps.board.loop_to_planning'), status: 'pending' },
    );
    dagEdges.push(
      { from: idOf(keys[keys.length - 1]), to: 'review' },
      { from: 'review', to: 'loop-implement', style: 'loop', label: i18nT('apps.board.dag_loop_edge_label') },
      { from: 'review', to: 'loop-plan', style: 'loop', label: i18nT('apps.board.dag_loop_edge_label') },
    );
  }

  return (
    <div className="border border-border-strong rounded-lg overflow-hidden" data-testid={`board-job-${phase}`}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-bg-elevated text-left cursor-pointer"
      >
        <span className="flex items-center gap-2 text-[13px] font-semibold text-text">
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          {phaseLabel}
        </span>
        <span className="text-[11px] text-muted">{i18nT('apps.board.task_count', { count: keys.length })}</span>
      </button>
      {open && (
        <div className="p-2 flex flex-col gap-3 bg-bg">
          <div>
            <div className="flex items-center gap-1 mb-2">
              {(['dag', 'logs'] as const).map(v => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={`text-[11px] px-2 py-1 rounded cursor-pointer ${view === v ? 'bg-accent text-accent-fg' : 'text-muted hover:text-text bg-bg-elevated'}`}
                  data-testid={`board-job-${phase}-view-${v}`}
                >
                  {i18nT(VIEW_LABEL_KEY[v])}
                </button>
              ))}
            </div>
            {stages.length > 0 && (
              <StageBar stages={stages} statusOf={statusOfKey} selected={stage} onSelect={setStage} />
            )}
            <div data-testid={`board-job-${phase}-view-content`}>
              {(() => {
                const dag = (
                  <DagView
                    nodes={dagNodes}
                    edges={dagEdges}
                    onNodeClick={id => selectKey(keyOfId(id))}
                    selectedId={effectiveKey ? idOf(effectiveKey) : undefined}
                    loopAnnotations={loopAnnotations}
                  />
                )
                if (view === 'dag') return dag
                // Logs: split. The graph stays on the left; clicking a node shows that step's log on the right.
                return (
                  <div ref={splitRef} className="flex items-start" data-testid="board-logs-split">
                    <div className="min-w-0 overflow-auto" style={{ width: `${dagPct}%` }}>{dag}</div>
                    <div
                      role="separator"
                      aria-orientation="vertical"
                      title={i18nT('apps.board.resize_panes')}
                      onPointerDown={beginSplit}
                      className="mx-1 w-1.5 shrink-0 cursor-col-resize self-stretch rounded bg-border hover:bg-accent/60 active:bg-accent"
                      data-testid="board-logs-splitter"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="px-1 text-[12px] font-semibold text-text">
                        {effectiveKey ? i18nT('apps.board.log_for_step', { step: labelOf(effectiveKey) }) : i18nT('apps.board.log_pick_a_node')}
                      </div>
                      <TryTabs
                        entries={entriesForKey}
                        all={allTries}
                        selectedIteration={selectedEntry ? selectedEntry.iteration : null}
                        onSelect={it => { setAllTries(false); setSelectedIteration(it) }}
                        onAll={() => setAllTries(true)}
                      />
                      <LogViewer story={storyId} step={effectiveKey ?? ''} iteration={allTries || !selectedEntry ? null : selectedEntry.iteration} showTry={allTries} running={selectedEntry?.status === 'running'} />
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** A phone-friendly alternative to writing a whole markdown comment: one
 * input per open question, answered right below it, submitted as a single
 * numbered comment matching what rocket-confirm-plan (and a human reading
 * the thread) expects. Only rendered while the most recent comment is still
 * an unanswered OPEN QUESTIONS post (see findPendingOpenQuestions) - once
 * an answer comment goes out, this panel's own query refetch makes it
 * disappear on its own, same as a normal comment would. */
/** beads comments are append-only - there's no `bd` command to edit or
 * delete one in place (confirmed against the installed CLI; even Beadbox,
 * a dedicated beads GUI, only deletes and only on a server-mode workspace
 * crew-rocket's embedded-mode one isn't). So "editing" a comment here posts
 * a new comment carrying the correction, with the original left in place
 * underneath for history - the same effect as an edit, honestly labeled. */
function CommentItem({ storyId, comment }: { storyId: string; comment: BeadsComment }) {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(comment.text)

  const mutation = useMutation({
    mutationFn: (text: string) => boardApi.addComment(storyId, text),
    onSuccess: () => {
      setEditing(false)
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', storyId] })
    },
  })

  const submit = () => {
    const text = draft.trim()
    if (!text) return
    mutation.mutate(i18nT('apps.board.comment_edit_marker', { text }))
  }

  return (
    <div className="border border-border rounded-lg px-3 py-2" data-testid="board-comment">
      <div className="flex items-center gap-2 text-[11px] text-muted mb-1">
        <span className="font-medium text-text">{comment.author}</span>
        <span>{comment.created_at}</span>
        {!editing && (
          <button
            type="button"
            onClick={() => { setDraft(comment.text); setEditing(true) }}
            className="ml-auto text-muted hover:text-text cursor-pointer opacity-60 hover:opacity-100"
            data-testid="board-comment-edit-start"
          >
            <Pencil size={11} />
          </button>
        )}
      </div>
      {editing ? (
        <div className="flex flex-col gap-2" data-testid="board-comment-edit">
          <textarea
            value={draft}
            onChange={e => setDraft(e.target.value)}
            rows={3}
            className="w-full px-2 py-1.5 text-[13px] rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent resize-y"
            data-testid="board-comment-edit-input"
            autoFocus
          />
          <div className="text-[11px] text-muted">{i18nT('apps.board.comment_edit_hint')}</div>
          {mutation.isError && <span className="text-[11px] text-danger">{String(mutation.error)}</span>}
          <div className="flex items-center gap-2 self-end">
            <button type="button" onClick={() => setEditing(false)} className="text-[12px] text-muted hover:text-text cursor-pointer px-2 py-1">
              {i18nT('apps.board.edit_cancel')}
            </button>
            <button
              type="button"
              disabled={!draft.trim() || mutation.isPending}
              onClick={submit}
              className="flex items-center gap-1 text-[12px] py-1 px-3 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
              data-testid="board-comment-edit-save"
            >
              <Check size={12} />
              {i18nT('apps.board.edit_save')}
            </button>
          </div>
        </div>
      ) : (
        <div className="text-[13px]">
          <MarkdownRenderer content={comment.text} />
        </div>
      )}
    </div>
  );
}

function OpenQuestionsPanel({ storyId, questions }: { storyId: string; questions: ParsedQuestion[] }) {
  const queryClient = useQueryClient()
  const [answers, setAnswers] = useState<Record<number, string>>({})

  const mutation = useMutation({
    mutationFn: (body: string) => boardApi.addComment(storyId, body),
    onSuccess: () => {
      setAnswers({})
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', storyId] })
    },
  })

  const hasAnyAnswer = Object.values(answers).some(a => a.trim());

  return (
    <div
      className="border-2 border-accent/40 bg-accent/5 rounded-lg p-3 flex flex-col gap-3"
      data-testid="board-open-questions"
    >
      <div className="flex items-center gap-2 text-[13px] font-semibold text-text">
        <HelpCircle size={15} className="text-accent" />
        {i18nT('apps.board.open_questions_title')}
      </div>
      <div className="text-[11px] text-muted -mt-2">{i18nT('apps.board.open_questions_hint')}</div>
      {questions.map(q => (
        <div key={q.number} className="flex flex-col gap-1.5" data-testid={`board-open-question-${q.number}`}>
          <div className="text-[13px] text-text">
            <span className="font-semibold text-accent mr-1">{q.number}.</span>
            <MarkdownRenderer content={q.text} />
          </div>
          <textarea
            value={answers[q.number] ?? ''}
            onChange={e => setAnswers(prev => ({ ...prev, [q.number]: e.target.value }))}
            placeholder={i18nT('apps.board.open_questions_answer_placeholder')}
            rows={2}
            // py-3 + text-[15px], not the composer's denser text-[12px]/py-1.5 -
            // this panel is explicitly for a phone, where a thumb needs a
            // bigger, easier-to-hit field more than the screen needs density.
            className="w-full px-3 py-3 text-[15px] rounded-md border border-border bg-bg text-text placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-accent resize-y"
            data-testid={`board-open-question-${q.number}-answer`}
          />
        </div>
      ))}
      <div className="text-[11px] text-muted">{i18nT('apps.board.open_questions_skip_note')}</div>
      {mutation.isError && <span className="text-[11px] text-danger">{String(mutation.error)}</span>}
      <button
        type="button"
        disabled={!hasAnyAnswer || mutation.isPending}
        onClick={() => mutation.mutate(formatAnswers(questions, answers))}
        className="w-full flex items-center justify-center gap-1.5 text-[14px] py-3 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
        data-testid="board-open-questions-submit"
      >
        <Send size={14} />
        {i18nT('apps.board.open_questions_submit')}
      </button>
    </div>
  );
}

function CommentComposer({ storyId }: { storyId: string }) {
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const [tab, setTab] = useState<'write' | 'preview'>('write')

  const mutation = useMutation({
    mutationFn: (body: string) => boardApi.addComment(storyId, body),
    onSuccess: () => {
      setText('')
      setTab('write')
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', storyId] })
    },
  })

  return (
    <div className="border border-border rounded-lg overflow-hidden" data-testid="board-comment-composer">
      <div className="flex items-center gap-1 px-2 py-1 border-b border-border bg-bg-elevated">
        <button
          type="button"
          onClick={() => setTab('write')}
          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded cursor-pointer ${tab === 'write' ? 'bg-accent text-accent-fg' : 'text-muted hover:text-text'}`}
        >
          <Pencil size={11} />{i18nT('apps.board.comment_write')}
        </button>
        <button
          type="button"
          onClick={() => setTab('preview')}
          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded cursor-pointer ${tab === 'preview' ? 'bg-accent text-accent-fg' : 'text-muted hover:text-text'}`}
        >
          <Eye size={11} />{i18nT('apps.board.comment_preview')}
        </button>
      </div>
      {tab === 'write' ? (
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={i18nT('apps.board.comment_placeholder')}
          rows={4}
          className="w-full px-3 py-2 text-[12px] font-mono bg-bg text-text placeholder:text-muted focus:outline-none resize-y"
          data-testid="board-comment-input"
        />
      ) : (
        <div className="px-3 py-2 min-h-[80px] text-[13px]">
          {text.trim() ? <MarkdownRenderer content={text} /> : (
            <span className="text-muted text-[12px]">{i18nT('apps.board.comment_nothing_to_preview')}</span>
          )}
        </div>
      )}
      <div className="flex items-center justify-between px-2 py-1.5 border-t border-border bg-bg-elevated">
        {mutation.isError && <span className="text-[11px] text-danger">{String(mutation.error)}</span>}
        <div className="flex-1" />
        <button
          type="button"
          disabled={!text.trim() || mutation.isPending}
          onClick={() => mutation.mutate(text)}
          className="flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          data-testid="board-comment-submit"
        >
          <Send size={12} />
          {i18nT('apps.board.comment_submit')}
        </button>
      </div>
    </div>
  );
}

/**
 * On-demand refresh for the currently open story. Writes made through this
 * UI already invalidate the relevant queries on success (see the mutations
 * below), so this button exists for the case those can't: a Jira-backed
 * project can change from someone editing directly in Jira, which this app
 * never hears about until its own poll next happens to fire. Re-invalidating
 * the detail/history/list queries forces an immediate refetch instead of
 * waiting out `POLL_MS` - a plain pull, not a merge or conflict UI.
 */
function SyncButton({ storyId }: { storyId: string }) {
  const queryClient = useQueryClient()
  const [justSynced, setJustSynced] = useState(false)
  const mutation = useMutation({
    mutationFn: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', storyId] }),
      queryClient.invalidateQueries({ queryKey: ['board', 'history', storyId] }),
      queryClient.invalidateQueries({ queryKey: ['board', 'stories'] }),
    ]),
    onSuccess: () => {
      setJustSynced(true)
      setTimeout(() => setJustSynced(false), 2000)
    },
  })
  return (
    <div className="relative flex items-center">
      <button
        type="button"
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
        className="cursor-pointer text-muted hover:text-text disabled:opacity-50"
        title={i18nT('apps.board.sync_tooltip')}
        aria-label={i18nT('apps.board.sync')}
        data-testid="board-sync-button"
      >
        {mutation.isPending ? (
          <Loader2 size={16} className="animate-spin" />
        ) : justSynced ? (
          <Check size={16} className="text-ok" data-testid="board-sync-success" />
        ) : (
          <RefreshCw size={16} />
        )}
      </button>
      {mutation.isError && (
        <span className="absolute right-0 top-full text-[10px] text-danger whitespace-nowrap">{i18nT('apps.board.sync_failed')}</span>
      )}
    </div>
  );
}



export default function StoryModal({ story, phases, onClose }: {
  story: BoardStory
  phases: PhaseDef[]
  onClose: () => void
}) {
  const detailQuery = useQuery({
    queryKey: ['board', 'detail', story.id],
    queryFn: () => boardApi.detail(story.id),
    // Comments live here, and a job like Planning posts its own comment
    // (OPEN QUESTIONS) as a side effect of running - polling, same as
    // historyQuery below, means a comment posted while this modal is
    // already open actually shows up instead of needing a reopen.
    refetchInterval: POLL_MS,
  })
  const historyQuery = useQuery({
    queryKey: ['board', 'history', story.id],
    queryFn: () => boardApi.history(story.id),
    refetchInterval: POLL_MS,
  })

  const jobs = useMemo(() => {
    const entries = historyQuery.data?.history ?? []
    const current = historyQuery.data?.current_run ?? null
    const all = current ? [...entries, current] : entries
    const byPhase = new Map<string, RunRecord[]>()
    for (const entry of all) {
      // History recorded before phases.py merged ideate..retro into one
      // "pipeline" job still carries the old per-column phase strings
      // (grooming, planning, plan_review, approval, implementation,
      // verification, pr) - normalize those so an old story's timeline
      // reads as ONE consolidated job too, not one single-task accordion
      // per legacy column. "review"/"done" are unaffected - still their
      // own thing, same as always.
      const key = normalizeLegacyPhaseKey(entry.phase)
      if (!byPhase.has(key)) byPhase.set(key, [])
      byPhase.get(key)!.push(entry)
    }
    // Order jobs by the board's own phase order, not first-seen order, so the
    // timeline reads top-to-bottom the same way the board's columns do.
    const order = phases.map(p => p.key)
    return [...byPhase.entries()].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
  }, [historyQuery.data, phases])

  const detail = detailQuery.data
  const pendingQuestions = useMemo(
    () => findPendingOpenQuestions(detail?.comments ?? []),
    [detail],
  )
  const currentPhase = phases.find(p => p.key === story.phase)
  const humanReason = currentPhase
    ? needsHuman({ current_run: historyQuery.data?.current_run ?? null }, currentPhase, pendingQuestions !== null)
    : null

  const queryClient = useQueryClient()
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState('')
  const [editingDescription, setEditingDescription] = useState(false)
  const [whyDraft, setWhyDraft] = useState('')
  const [whatDraft, setWhatDraft] = useState('')

  const updateMutation = useMutation({
    mutationFn: (fields: Parameters<typeof boardApi.updateStory>[1]) => boardApi.updateStory(story.id, fields),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', story.id] })
      queryClient.invalidateQueries({ queryKey: ['board', 'stories'] })
    },
  })

  // Fills the app's own area (the timeline page is `relative`), not the viewport: the host's window bar and navigation stay visible.
  return (
    <div className="absolute inset-0 z-40 flex bg-bg" data-testid="board-timeline-drawer">
      <div className="relative flex h-full w-full flex-col bg-bg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] text-muted">{story.epic_title}</div>
            {editingTitle ? (
              <div className="flex items-center gap-2 mt-0.5" data-testid="board-title-edit">
                <input
                  value={titleDraft}
                  onChange={e => setTitleDraft(e.target.value)}
                  className="flex-1 min-w-0 px-2 py-1 text-[16px] font-semibold rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent"
                  data-testid="board-title-input"
                  autoFocus
                />
                <button
                  type="button"
                  disabled={!titleDraft.trim() || updateMutation.isPending}
                  onClick={() => updateMutation.mutate({ title: titleDraft.trim() }, { onSuccess: () => setEditingTitle(false) })}
                  className="text-accent hover:text-accent-hover cursor-pointer disabled:opacity-50"
                  data-testid="board-title-save"
                >
                  <Check size={16} />
                </button>
                <button type="button" onClick={() => setEditingTitle(false)} className="text-muted hover:text-text cursor-pointer" data-testid="board-title-cancel">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 group">
                <div className="text-[16px] font-semibold text-text">{detail?.title ?? story.title}</div>
                <button
                  type="button"
                  onClick={() => { setTitleDraft(detail?.title ?? story.title); setEditingTitle(true) }}
                  className="text-muted hover:text-text cursor-pointer opacity-60 hover:opacity-100"
                  data-testid="board-title-edit-start"
                >
                  <Pencil size={12} />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2 mt-1.5">
              <Badge variant="muted" className="text-[10px]">{story.phase_label}</Badge>
              {detail?.status && <Badge variant="muted" className="text-[10px]">{detail.status}</Badge>}
              {detail?.owner && <span className="text-[11px] text-muted">{detail.owner}</span>}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <PlayPause story={story} size={16} />
            <RestartMenu story={story} />
            <StoryChats storyId={story.id} title={detail?.title ?? story.title} chats={detail?.chats ?? []} />
            <SyncButton storyId={story.id} />
            <button type="button" onClick={onClose} className="cursor-pointer text-muted hover:text-text" data-testid="board-timeline-close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-5">
        <div className="mx-auto flex min-w-0 max-w-[1400px] flex-col gap-5">
          {detailQuery.error && <ErrorNotice message={String(detailQuery.error)} />}

          {humanReason && (
            <div
              className="flex items-center gap-2 text-[13px] font-semibold text-warn bg-warn/10 border-2 border-warn rounded-lg px-3 py-2"
              data-testid="board-modal-needs-human"
            >
              <AlertTriangle size={15} />
              {i18nT(NEEDS_HUMAN_LABEL_KEY[humanReason])}
            </div>
          )}

          <section>
            <div className="flex items-center gap-1.5 mb-2">
              <div className="text-[12px] font-medium text-muted">{i18nT('apps.board.description_title')}</div>
              {!editingDescription && (
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseSpec(detail?.description ?? '')
                    setWhyDraft(parsed.why)
                    setWhatDraft(parsed.what)
                    setEditingDescription(true)
                  }}
                  className="text-muted hover:text-text cursor-pointer opacity-60 hover:opacity-100"
                  data-testid="board-description-edit-start"
                >
                  <Pencil size={11} />
                </button>
              )}
            </div>
            {editingDescription ? (
              <div className="flex flex-col gap-3" data-testid="board-description-edit">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-medium text-muted">{i18nT('apps.board.spec_why_label')}</label>
                  <textarea
                    value={whyDraft}
                    onChange={e => setWhyDraft(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 text-[13px] font-mono rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent resize-y"
                    data-testid="board-spec-why-input"
                    autoFocus
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-medium text-muted">{i18nT('apps.board.spec_what_label')}</label>
                  <textarea
                    value={whatDraft}
                    onChange={e => setWhatDraft(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 text-[13px] font-mono rounded-md border border-border bg-bg text-text focus:outline-none focus:ring-1 focus:ring-accent resize-y"
                    data-testid="board-spec-what-input"
                  />
                </div>
                <div className="flex items-center gap-2 self-end">
                  <button type="button" onClick={() => setEditingDescription(false)} className="text-[12px] text-muted hover:text-text cursor-pointer px-2 py-1">
                    {i18nT('apps.board.edit_cancel')}
                  </button>
                  <button
                    type="button"
                    disabled={updateMutation.isPending}
                    onClick={() => updateMutation.mutate(
                      { description: composeSpec({ why: whyDraft, what: whatDraft }) },
                      { onSuccess: () => setEditingDescription(false) },
                    )}
                    className="flex items-center gap-1 text-[12px] py-1 px-3 rounded-md bg-accent text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
                    data-testid="board-description-save"
                  >
                    <Check size={12} />
                    {i18nT('apps.board.edit_save')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-[13px]" data-testid="board-description">
                {detail?.description ? <MarkdownRenderer content={detail.description} /> : (
                  <span className="text-muted">{i18nT('apps.board.no_description')}</span>
                )}
              </div>
            )}
          </section>

          {pendingQuestions && (
            <section>
              <OpenQuestionsPanel storyId={story.id} questions={pendingQuestions} />
            </section>
          )}

          <PlanDocs storyId={story.id} running={story.current_run !== null || story.phase !== 'done'} />

          <section>
            <div className="text-[12px] font-medium text-muted mb-2">{i18nT('apps.board.timeline_title')}</div>
            <div className="flex flex-col gap-2">
              {jobs.length === 0 ? (
                <div className="text-[12px] text-muted">{i18nT('apps.board.no_history_yet')}</div>
              ) : (
                jobs.map(([phase, entries]) => (
                  <JobGroup
                    key={phase}
                    storyId={story.id}
                    phase={phase}
                    phaseLabel={phases.find(p => p.key === phase)?.label ?? phase}
                    taskKeys={phases.find(p => p.key === phase)?.tasks ?? []}
                    graph={phases.find(p => p.key === phase)?.graph}
                    entries={entries}
                    storyPhase={story.phase}
                  />
                ))
              )}
            </div>
          </section>

          <section>
            <div className="text-[12px] font-medium text-muted mb-2">
              {i18nT('apps.board.comments_title', { count: detail?.comments.length ?? 0 })}
            </div>
            <div className="flex flex-col gap-2 mb-3">
              {(detail?.comments ?? []).map(c => (
                <CommentItem key={c.id} storyId={story.id} comment={c} />
              ))}
            </div>
            <CommentComposer storyId={story.id} />
          </section>
        </div>
        </div>
      </div>
    </div>
  );
}
