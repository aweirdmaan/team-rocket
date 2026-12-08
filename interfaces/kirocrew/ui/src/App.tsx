import { useAppApi } from '@kirocrew/app-sdk'
import { Badge, Card, CardTitle, EmptyState, PageHeader } from '@kirocrew/app-sdk/ui'
import { useCallback, useEffect, useState } from 'react'
import { STEPS, canApprove, control, needsHuman, stepStatuses, type StorySummary } from './phase'

const BASE = '/api/apps/team-rocket'

interface Question { id: string; text: string; answer: string }
interface Detail extends StorySummary {
  files: Record<string, string>
  questionList: Question[]
  reviewRound: { state: string; reason: string } | null
}
interface Proposal { id: string; title: string; description?: string }
type Api = ReturnType<typeof useAppApi>
type Act = (f: () => Promise<unknown>) => Promise<void>

export default function TeamRocket() {
  const api = useAppApi()
  const [stories, setStories] = useState<StorySummary[]>([])
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState('')

  const refresh = useCallback(async () => {
    try {
      const s = await api.get<{ stories: StorySummary[] }>(`${BASE}/stories`)
      setStories(s.stories)
      const p = await api.get<{ proposals: Proposal[] }>(`${BASE}/proposals`).catch(() => ({ proposals: [] }))
      setProposals(p.proposals)
      setError('')
    } catch (e) {
      setError(String(e))
    }
  }, [api])

  useEffect(() => {
    void refresh()
    const t = setInterval(() => void refresh(), 4000)
    return () => clearInterval(t)
  }, [refresh])

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn()
    } catch (e) {
      setError(String(e))
    }
    await refresh()
  }

  const start = () =>
    act(async () => {
      const r = await api.post<{ story: string }>(`${BASE}/stories`, { text: draft })
      setDraft('')
      await api.post(`${BASE}/stories/${r.story}/pipeline`, { action: 'play' })
    })

  const waiting = stories.filter((s) => needsHuman(s)).length

  return (
    <>
      <PageHeader title="Timeline" subtitle={`${stories.length} stories · ${waiting} waiting on you`} />
      <div className="px-6 pb-8 overflow-y-auto flex-1 min-h-0">
        {error && <p className="text-sm text-red-500 mb-3">{error}</p>}
        <Card>
          <CardTitle>New story</CardTitle>
          <textarea
            className="w-full rounded border p-2 text-sm"
            rows={2}
            placeholder="A Jira key (PROJ-123) or a description"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="mt-2 text-sm underline" disabled={!draft.trim()} onClick={start}>
            Start planning
          </button>
        </Card>
        {stories.length === 0 && <EmptyState title="No stories yet" description="Start one above." />}
        {stories.map((s) => (
          <StoryRow key={s.id} s={s} api={api} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} act={act} onError={setError} version={stories} />
        ))}
        {proposals.length > 0 && (
          <Card>
            <CardTitle>Learning proposals</CardTitle>
            {proposals.map((p) => (
              <div key={p.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                <div>
                  <div className="font-medium">{p.title}</div>
                  {p.description && <div className="text-muted whitespace-pre-wrap">{p.description}</div>}
                </div>
                <div className="flex gap-3 shrink-0">
                  <button onClick={() => act(() => api.post(`${BASE}/proposals/${p.id}/approve`))}>Approve</button>
                  <button onClick={() => act(() => api.post(`${BASE}/proposals/${p.id}/reject`))}>Reject</button>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </>
  )
}

function StoryRow(props: { s: StorySummary; api: Api; open: boolean; onToggle: () => void; act: Act; onError: (e: string) => void; version: StorySummary[] }) {
  const { api } = props
  const { s } = props
  const ctl = control(s)
  const wait = needsHuman(s)
  const statuses = stepStatuses(s.pipeline.step, s.pipeline.state)
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <button className="text-left font-medium" onClick={props.onToggle}>
          {s.id} <span className="text-muted font-normal">{s.title}</span>
        </button>
        <div className="flex items-center gap-3">
          <Badge>{s.pipeline.state.replace('_', ' ')}</Badge>
          {ctl && (
            <button onClick={() => props.act(() => api.post(`${BASE}/stories/${s.id}/pipeline`, { action: ctl }))}>
              {ctl === 'play' ? 'Play' : 'Pause'}
            </button>
          )}
        </div>
      </div>
      <div className="flex gap-1 mt-2" aria-label="pipeline">
        {STEPS.map((step) => (
          <span
            key={step}
            title={`${step}: ${statuses[step]}`}
            className="h-2 flex-1 rounded"
            style={{ background: statuses[step] === 'done' ? 'var(--color-accent, #2a9d8f)' : statuses[step] === 'current' ? '#e9c46a' : '#ccc4' }}
          />
        ))}
      </div>
      {wait && <p className="text-sm mt-2">⚠ {wait}</p>}
      {props.open && <StoryDetail id={s.id} api={api} act={props.act} onError={props.onError} version={props.version} />}
    </Card>
  )
}

function StoryDetail(props: { id: string; api: Api; act: Act; onError: (e: string) => void; version: StorySummary[] }) {
  const { api } = props
  const [d, setD] = useState<Detail | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [pr, setPr] = useState('')
  useEffect(() => {
    api.get<Detail>(`${BASE}/stories/${props.id}`).then(setD).catch((e) => props.onError(String(e)))
  }, [props.id, props.version])
  if (!d) return <p className="text-sm text-muted mt-2">Loading…</p>
  return (
    <div className="mt-3 text-sm">
      {d.questionList.map((q) => (
        <div key={q.id} className="mb-2">
          <div>
            <b>{q.id}</b> {q.text}
          </div>
          <input
            className="w-full rounded border p-1"
            defaultValue={q.answer}
            onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
            onBlur={() =>
              answers[q.id] !== undefined &&
              props.act(() => api.post(`${BASE}/stories/${d.id}/answers`, { question: q.id, answer: answers[q.id] }))
            }
          />
        </div>
      ))}
      {canApprove(d) && (
        <button className="underline" onClick={() => props.act(() => api.post(`${BASE}/stories/${d.id}/approve`))}>
          Approve the plan
        </button>
      )}
      {d.pipeline.state === 'done' && (
        <div className="mt-2">
          <input className="w-2/3 rounded border p-1" placeholder="PR URL with review comments" value={pr} onChange={(e) => setPr(e.target.value)} />{' '}
          <button
            className="underline"
            disabled={!pr.trim()}
            onClick={() => props.act(() => api.post(`${BASE}/stories/${d.id}/reviews`, { pr: pr.trim() }))}
          >
            Process review comments
          </button>
          {d.reviewRound && (
            <p className="mt-1">
              Review round: {d.reviewRound.state.replace('_', ' ')}
              {d.reviewRound.reason ? ` (${d.reviewRound.reason})` : ''}
            </p>
          )}
        </div>
      )}
      {d.files['planning/grapes.md'] && <pre className="mt-2 whitespace-pre-wrap">{d.files['planning/grapes.md']}</pre>}
    </div>
  )
}
