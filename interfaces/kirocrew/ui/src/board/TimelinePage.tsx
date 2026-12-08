/**
 * Story Timeline — replaces the old kanban board. Every story now runs as
 * ONE pipeline (ideate through retro, see kiro_crew.board.phases's module
 * docstring), so there's nothing left to usefully show as columns; what's
 * left to show is WHEN each story is scheduled, in what order relative to
 * its siblings, and whether it's quietly running or needs a human right
 * now - a Jira-style timeline, not a board.
 *
 * - Horizontal axis: each story's start_date/due_date (see boardApi.ts and
 *   kiro_crew.board.stories's module comment for where these actually live
 *   in beads - due_at natively, start_date/rank on its metadata map).
 *   Dragging a bar's body reschedules it; dragging an edge resizes it.
 * - Vertical order: stories within an epic are reorderable (persisted via
 *   `rank`, a float - see stories.py) using @dnd-kit/sortable, the same
 *   library already used for ChatSidebar/ArtifactsPage's drag-and-drop.
 * - Dependency arrows: drawn between two stories under the same epic that
 *   have a non-parent-child beads dependency edge (story.depends_on).
 * - Clicking a row (not dragging) opens the same StoryModal the old board
 *   used - full pipeline DAG, comments, timeline, all unchanged there.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import * as sdk from '@kirocrew/app-sdk'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  GripVertical, CheckCircle2, AlertTriangle, Loader2, Check, X, CalendarPlus,
  GanttChart, Lightbulb, ChevronDown, ChevronRight, Wrench, Undo2, XCircle, Settings,
} from 'lucide-react'
import { Badge } from '../host/ui'
import ErrorNotice from '../host/ErrorNotice'
import { boardApi, type BoardStory, type PhaseDef } from './boardApi'
import { needsHuman, NEEDS_HUMAN_LABEL_KEY } from './needsHuman'
import { epicAccent } from './epicColor'
import StoryModal from './StoryModal'
import NewStory from './NewStory'
import LearningPanel from './LearningPanel'
import ProjectSettingsPanel from './ProjectSettingsPanel'
import PlayPause from './PlayPause'
import { STORY_STATUSES, storyStatus } from './storyStatus'
import { projectsApi } from './projectsApi'
import { i18nT } from '../host/i18n'
import { fmtDateFields, compareText } from '../host/format'

// The host's navigate, or null on a host that does not provide it (then the page's own history is used).
const useHostNavigate: () => ((to: string) => void) | null = (sdk as { useNavigate?: () => (to: string) => void }).useNavigate ?? (() => null)

const POLL_MS = 3000
const DAY_MS = 86_400_000
const ROW_H = 44
const LABEL_W = 'var(--label-w)'  // set on the scroller; the person drags the header's edge to change it
const LABEL_MIN = 200
const LABEL_MAX = 640
const LABEL_DEFAULT = 272
const LABEL_KEY = 'team-rocket.label-w'
const WORKSPACE_KEY = 'team-rocket.workspace'

type Zoom = 'week' | 'quarter'
const PX_PER_DAY: Record<Zoom, number> = { week: 32, quarter: 6 }
// How many days the scrollable canvas spans, centered so "today" lands
// roughly a third of the way in (room to schedule ahead, some history
// still visible behind it without needing to scroll left immediately).
const SPAN_DAYS: Record<Zoom, number> = { week: 140, quarter: 540 }
const LEAD_DAYS: Record<Zoom, number> = { week: 21, quarter: 90 }


function parseDate(s: string | null): Date | null {
  if (!s) return null
  const d = new Date(s.length <= 10 ? `${s}T00:00:00Z` : s)
  return Number.isNaN(d.getTime()) ? null : d
}
function fmtDay(d: Date): string {
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' })
}
function toDateInputValue(d: Date): string {
  return d.toISOString().slice(0, 10)
}
function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DAY_MS)
}
function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * DAY_MS)
}
function startOfDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}
function isWeekend(d: Date): boolean {
  const day = d.getUTCDay()
  return day === 0 || day === 6
}

interface TimeScale {
  anchor: Date
  pxPerDay: number
  totalPx: number
  x: (d: Date) => number
  dateAt: (px: number) => Date
}

function useTimeScale(zoom: Zoom): TimeScale {
  return useMemo(() => {
    const today = startOfDay(new Date())
    const anchor = addDays(today, -LEAD_DAYS[zoom])
    const pxPerDay = PX_PER_DAY[zoom]
    const totalPx = SPAN_DAYS[zoom] * pxPerDay
    return {
      anchor, pxPerDay, totalPx,
      x: d => daysBetween(anchor, d) * pxPerDay,
      dateAt: px => addDays(anchor, Math.round(px / pxPerDay)),
    }
  }, [zoom])
}

/** Shaded weekend columns, the same full height as the body - a cheap,
 * constant visual rhythm Jira's own timeline uses so a bar's length reads
 * against the calendar at a glance, not just against a ruler at the top. */
function WeekendBands({ scale, height }: { scale: TimeScale; height: number | string }) {
  const bands = useMemo(() => {
    if (scale.pxPerDay < 10) return [] // too thin to read as a column once zoomed out
    const out: { x: number }[] = []
    const days = Math.ceil(scale.totalPx / scale.pxPerDay)
    for (let i = 0; i <= days; i++) {
      const d = addDays(scale.anchor, i)
      if (isWeekend(d)) out.push({ x: i * scale.pxPerDay })
    }
    return out
  }, [scale])
  if (bands.length === 0) return null
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ width: scale.totalPx }}>
      {bands.map(b => (
        <div key={b.x} className="absolute top-0 bg-[var(--bg-hover)]/40" style={{ left: b.x, width: scale.pxPerDay, height }} />
      ))}
    </div>
  )
}

function TimelineHeader({ scale, zoom }: { scale: TimeScale; zoom: Zoom }) {
  const ticks = useMemo(() => {
    const out: { x: number; label: string; major: boolean }[] = []
    const days = SPAN_DAYS[zoom]
    if (zoom === 'week') {
      for (let i = 0; i <= days; i += 7) {
        const d = addDays(scale.anchor, i)
        out.push({ x: i * scale.pxPerDay, label: fmtDateFields(d, { month: 'short', day: 'numeric' }), major: d.getUTCDate() <= 7 })
      }
    } else {
      let d = new Date(Date.UTC(scale.anchor.getUTCFullYear(), scale.anchor.getUTCMonth(), 1))
      const end = addDays(scale.anchor, days)
      while (d < end) {
        out.push({
          x: daysBetween(scale.anchor, d) * scale.pxPerDay,
          label: fmtDateFields(d, { month: 'short', year: 'numeric' }),
          major: d.getUTCMonth() % 3 === 0,
        })
        d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))
      }
    }
    return out
  }, [scale, zoom])

  return (
    <div className="relative isolate h-8 border-b border-border-strong bg-bg" style={{ width: scale.totalPx }} data-testid="timeline-header">
      <WeekendBands scale={scale} height="100%" />
      {ticks.map(t => (
        <div
          key={t.x}
          className={`absolute top-0 h-full border-l ${t.major ? 'border-border-strong' : 'border-border'} pl-1.5 pt-1.5 text-[10px] whitespace-nowrap ${t.major ? 'text-text font-semibold' : 'text-muted'}`}
          style={{ left: t.x }}
        >
          {t.label}
        </div>
      ))}
    </div>
  )
}

function TodayLine({ scale, height }: { scale: TimeScale; height: number | string }) {
  const x = scale.x(startOfDay(new Date()))
  if (x < 0 || x > scale.totalPx) return null
  return (
    <div className="absolute top-0 w-px bg-danger z-10 pointer-events-none" style={{ left: x, height }} data-testid="timeline-today-line">
      <div className="absolute -top-1 -left-[3px] w-[7px] h-[7px] rounded-full bg-danger" />
    </div>
  )
}

type DragMode = 'move' | 'resize-start' | 'resize-end'

function StoryBar({
  story, scale, onReschedule, onOpen,
}: {
  story: BoardStory
  scale: TimeScale
  onReschedule: (startDate: string, dueDate: string) => void
  onOpen: () => void
}) {
  const start = parseDate(story.start_date)
  const due = parseDate(story.due_date)
  const [dragPxDelta, setDragPxDelta] = useState<{ mode: DragMode; delta: number } | null>(null)
  const dragState = useRef<{ mode: DragMode; startX: number; startDate: Date; dueDate: Date } | null>(null)

  if (!start || !due) {
    return (
      <button
        type="button"
        onClick={() => {
          const today = startOfDay(new Date())
          onReschedule(toDateInputValue(today), toDateInputValue(addDays(today, 3)))
        }}
        className="absolute top-2 flex items-center gap-1 text-[11px] text-muted hover:text-accent hover:border-accent border border-dashed border-border rounded-full px-2.5 py-1 cursor-pointer transition-colors"
        style={{ left: scale.x(startOfDay(new Date())) }}
        data-testid={`timeline-schedule-${story.id}`}
      >
        <CalendarPlus size={11} />
        {i18nT('apps.board.schedule_story')}
      </button>
    )
  }

  const baseX = scale.x(start)
  const baseW = Math.max(scale.pxPerDay, scale.x(due) - baseX + scale.pxPerDay)
  let left = baseX
  let width = baseW
  if (dragPxDelta) {
    if (dragPxDelta.mode === 'move') left = baseX + dragPxDelta.delta
    if (dragPxDelta.mode === 'resize-start') { left = baseX + dragPxDelta.delta; width = baseW - dragPxDelta.delta }
    if (dragPxDelta.mode === 'resize-end') width = baseW + dragPxDelta.delta
  }
  width = Math.max(scale.pxPerDay, width)

  const beginDrag = (mode: DragMode) => (e: React.PointerEvent) => {
    e.stopPropagation()
    e.preventDefault()
    const startX = e.clientX
    dragState.current = { mode, startX, startDate: start, dueDate: due }
    // Pointer capture: without it, a fast real-world drag that briefly
    // crosses another element with its own pointer handling (a resize
    // handle, a sortable row's grip) can stop delivering move/up events to
    // this gesture entirely, silently abandoning the drag mid-flight -
    // exactly the kind of bug a slow, synthetic jsdom pointermove sequence
    // in a test never reproduces. Capturing on the element that started the
    // gesture is the standard fix.
    try { (e.target as Element).setPointerCapture(e.pointerId) } catch { /* unsupported in some test environments */ }
    const onMove = (ev: PointerEvent) => {
      setDragPxDelta({ mode, delta: ev.clientX - startX })
    }
    const cleanup = () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointercancel', onCancel)
      setDragPxDelta(null)
    }
    const onCancel = () => {
      // The gesture was interrupted (tab switch, OS-level gesture, etc.) -
      // snap back to the pre-drag position rather than leaving stale
      // listeners registered, which would otherwise pile up across drags
      // and could fire a reschedule from an abandoned gesture's stale data.
      cleanup()
    }
    const onUp = (ev: PointerEvent) => {
      const deltaDays = Math.round((ev.clientX - startX) / scale.pxPerDay)
      cleanup()
      if (deltaDays === 0) { if (mode === 'move') onOpen(); return }
      const state = dragState.current
      if (!state) return
      let newStart = state.startDate
      let newDue = state.dueDate
      if (mode === 'move') { newStart = addDays(state.startDate, deltaDays); newDue = addDays(state.dueDate, deltaDays) }
      if (mode === 'resize-start') { newStart = addDays(state.startDate, deltaDays); if (newStart >= newDue) newStart = addDays(newDue, -1) }
      if (mode === 'resize-end') { newDue = addDays(state.dueDate, deltaDays); if (newDue <= newStart) newDue = addDays(newStart, 1) }
      onReschedule(toDateInputValue(newStart), toDateInputValue(newDue))
    }
    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
    document.addEventListener('pointercancel', onCancel)
  }

  const humanReason = needsHuman(story, { key: story.phase ?? '', manual: story.phase === 'review' || story.phase === 'done' }, story.pending_open_questions, story.recommendation)
  const status = storyStatus(story, humanReason)
  const color = status.bar
  const labelOutside = width < 90

  return (
    <div
      className={`absolute top-1/2 -translate-y-1/2 h-6 rounded-full flex items-center px-2.5 text-[11px] font-medium text-accent-fg cursor-grab select-none shadow-sm hover:brightness-110 transition-[filter] ${color}`}
      style={{ left, width }}
      onPointerDown={beginDrag('move')}
      data-testid={`timeline-bar-${story.id}`}
      title={story.title}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize"
        onPointerDown={beginDrag('resize-start')}
        data-testid={`timeline-bar-resize-start-${story.id}`}
      />
      {!labelOutside && (
        <span className="truncate flex-1">
          {humanReason && <AlertTriangle size={10} className="inline mr-1 -mt-0.5" />}
          {story.title}
        </span>
      )}
      {story.current_run?.status === 'running' && <Loader2 size={11} className="animate-spin ml-1 shrink-0" />}
      <div
        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize"
        onPointerDown={beginDrag('resize-end')}
        data-testid={`timeline-bar-resize-end-${story.id}`}
      />
      {dragPxDelta && (
        <span
          className="pointer-events-none absolute left-full top-1/2 z-30 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-border-strong bg-bg-elevated px-2 py-0.5 text-[11px] font-medium text-text shadow-sm"
          data-testid={`timeline-bar-dates-${story.id}`}
        >
          {i18nT('apps.board.drag_dates', {
            start: fmtDay(scale.dateAt(left)),
            end: fmtDay(scale.dateAt(left + width - scale.pxPerDay)),
            days: Math.max(1, Math.round(width / scale.pxPerDay)),
          })}
        </span>
      )}
      {labelOutside && !dragPxDelta && (
        <span className="absolute left-full ml-2 text-text text-[11px] whitespace-nowrap">
          {humanReason && <AlertTriangle size={10} className="inline mr-1 -mt-0.5 text-warn" />}
          {story.title}
        </span>
      )}
    </div>
  )
}

function StoryRow({
  story, scale, phases, busy, striped, last, onReschedule, onOpen,
  onApprove, onRequestChanges, onResumeImplementation, onResumePlanning,
}: {
  story: BoardStory
  scale: TimeScale
  phases: PhaseDef[]
  busy: boolean
  striped: boolean
  last: boolean
  onReschedule: (startDate: string, dueDate: string) => void
  onOpen: () => void
  onApprove: (mrUrl: string) => void
  onRequestChanges: (mrUrl: string) => void
  onResumeImplementation: () => void
  onResumePlanning: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: story.id })
  const phase = phases.find(p => p.key === story.phase) ?? { key: '', label: '', tasks: [], manual: false }
  const humanReason = needsHuman(story, phase, story.pending_open_questions, story.recommendation)
  const status = storyStatus(story, humanReason)
  const running = story.current_run?.status === 'running'
  const canAdvance = story.phase === 'review' && !running && !story.recommendation
  const canLoopBack = story.phase === 'review' && !running && !!story.recommendation
  const [showAdvanceForm, setShowAdvanceForm] = useState(false)
  const [mrUrl, setMrUrl] = useState('')

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition, height: ROW_H, opacity: isDragging ? 0.5 : 1 }}
      className={`flex group ${striped ? 'bg-[var(--bg-hover)]/30' : ''} hover:bg-[var(--bg-hover)]/60 transition-colors`}
      data-testid={`timeline-row-${story.id}`}
    >
      {/* Square opaque backing, so the rounded corners of the cell inside never show what scrolls underneath. */}
      <div className="shrink-0 sticky left-0 z-20 bg-bg" style={{ width: LABEL_W }}>
      <div
        className={`box-border h-full w-full flex items-center gap-1.5 px-2 border-l border-r border-border-strong cursor-pointer bg-bg group-hover:bg-[var(--bg-hover)] transition-colors ${last ? 'border-b border-b-border rounded-bl-lg' : ''}`}
        onClick={onOpen}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={e => e.stopPropagation()}
          className="text-muted hover:text-text cursor-grab shrink-0 opacity-40 group-hover:opacity-100 transition-opacity"
          data-testid={`timeline-reorder-${story.id}`}
        >
          <GripVertical size={14} />
        </button>
        <PlayPause story={story} />
        <div className="min-w-0 flex-1">
          <div className="text-[12px] text-text truncate font-medium leading-tight">{story.title}</div>
          <div className="flex items-center gap-1 mt-0.5 flex-wrap">
            {status.key !== 'not_started' && (
              <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${status.pill}`} data-testid={`timeline-status-${story.id}`}>
                {i18nT(status.labelKey)}
              </span>
            )}
            {story.priority !== null && story.priority !== undefined && (
              <Badge variant="muted" className="text-[9px]">{i18nT('apps.board.priority_short', { priority: story.priority })}</Badge>
            )}
          </div>
        </div>
        {canAdvance && !showAdvanceForm && (
          <button
            type="button"
            onClick={e => { e.stopPropagation(); setShowAdvanceForm(true); }}
            disabled={busy}
            className="text-ok hover:opacity-80 cursor-pointer disabled:opacity-50 shrink-0"
            data-testid={`timeline-advance-${story.id}`}
            title={i18nT('apps.board.mark_reviewed_done')}
          >
            <CheckCircle2 size={16} />
          </button>
        )}
        {canAdvance && showAdvanceForm && (
          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            <input
              value={mrUrl}
              onChange={e => setMrUrl(e.target.value)}
              placeholder={i18nT('apps.board.mr_url_placeholder')}
              className="w-20 px-1 py-0.5 text-[10px] rounded border border-border bg-bg text-text placeholder:text-muted focus:outline-none"
              data-testid={`timeline-advance-mr-url-${story.id}`}
              autoFocus
            />
            <button
              type="button"
              disabled={!mrUrl.trim() || busy}
              onClick={() => onApprove(mrUrl.trim())}
              className="text-ok cursor-pointer disabled:opacity-50"
              data-testid={`timeline-advance-confirm-${story.id}`}
              title={i18nT('apps.board.mark_reviewed_done')}
            >
              <Check size={13} />
            </button>
            <button
              type="button"
              disabled={!mrUrl.trim() || busy}
              onClick={() => onRequestChanges(mrUrl.trim())}
              className="text-warn cursor-pointer disabled:opacity-50"
              data-testid={`timeline-request-changes-confirm-${story.id}`}
              title={i18nT('apps.board.request_changes')}
            >
              <XCircle size={13} />
            </button>
            <button
              type="button"
              onClick={() => setShowAdvanceForm(false)}
              className="text-muted cursor-pointer"
              data-testid={`timeline-advance-cancel-${story.id}`}
            >
              <X size={13} />
            </button>
          </div>
        )}
        {canLoopBack && (
          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()} title={story.recommendation ?? ''}>
            <button
              type="button"
              disabled={busy}
              onClick={onResumeImplementation}
              className="text-accent hover:opacity-80 cursor-pointer disabled:opacity-50 shrink-0"
              data-testid={`timeline-resume-implementation-${story.id}`}
              title={i18nT('apps.board.loop_to_implementation')}
            >
              <Wrench size={15} />
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onResumePlanning}
              className="text-warn hover:opacity-80 cursor-pointer disabled:opacity-50 shrink-0"
              data-testid={`timeline-resume-planning-${story.id}`}
              title={i18nT('apps.board.loop_to_planning')}
            >
              <Undo2 size={15} />
            </button>
          </div>
        )}
      </div>
      </div>
      <div className={`relative isolate shrink-0 overflow-hidden ${last ? 'border-b border-border' : ''}`} style={{ width: scale.totalPx }}>
        <WeekendBands scale={scale} height={ROW_H} />
        <TodayLine scale={scale} height={ROW_H} />
        <StoryBar story={story} scale={scale} onReschedule={onReschedule} onOpen={onOpen} />
      </div>
    </div>
  );
}

function DependencyArrows({ stories, scale, rowIndex }: { stories: BoardStory[]; scale: TimeScale; rowIndex: Map<string, number> }) {
  const byId = useMemo(() => new Map(stories.map(s => [s.id, s])), [stories]);
  const lines = useMemo(() => {
    const out: { x1: number; y1: number; x2: number; y2: number; key: string }[] = []
    for (const story of stories) {
      const due = parseDate(story.due_date)
      const myStart = parseDate(story.start_date)
      const myRow = rowIndex.get(story.id)
      if (myRow === undefined || !myStart) continue
      for (const depId of story.depends_on) {
        const dep = byId.get(depId)
        const depRow = rowIndex.get(depId)
        if (!dep || depRow === undefined) continue
        const depDue = parseDate(dep.due_date)
        if (!depDue) continue
        out.push({
          x1: scale.x(depDue) + scale.pxPerDay,
          y1: depRow * ROW_H + ROW_H / 2,
          x2: scale.x(myStart),
          y2: myRow * ROW_H + ROW_H / 2,
          key: `${depId}->${story.id}`,
        })
      }
      void due
    }
    return out
  }, [stories, scale, rowIndex, byId])

  if (lines.length === 0) return null
  return (
    <svg
      className="absolute top-0 left-0 pointer-events-none z-[5]"
      width={scale.totalPx}
      height={stories.length * ROW_H}
      data-testid="timeline-dependency-arrows"
    >
      <defs>
        <marker id="timeline-arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" className="fill-muted" />
        </marker>
      </defs>
      {lines.map(l => (
        <path
          key={l.key}
          d={`M${l.x1},${l.y1} C${l.x1 + 20},${l.y1} ${l.x2 - 20},${l.y2} ${l.x2},${l.y2}`}
          className="stroke-muted"
          strokeWidth={1.5}
          fill="none"
          markerEnd="url(#timeline-arrowhead)"
        />
      ))}
    </svg>
  )
}

function EpicSection({
  epicId, epicTitle, stories, scale, phases, busy, onReorder, onReschedule, onOpen,
  onApprove, onRequestChanges, onResumeImplementation, onResumePlanning,
}: {
  epicId: string
  epicTitle: string
  stories: BoardStory[]
  scale: TimeScale
  phases: PhaseDef[]
  busy: boolean
  onReorder: (orderedIds: string[]) => void
  onReschedule: (storyId: string, startDate: string, dueDate: string) => void
  onOpen: (story: BoardStory) => void
  onApprove: (storyId: string, mrUrl: string) => void
  onRequestChanges: (storyId: string, mrUrl: string) => void
  onResumeImplementation: (storyId: string) => void
  onResumePlanning: (storyId: string) => void
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))
  const rowIndex = useMemo(() => new Map(stories.map((s, i) => [s.id, i])), [stories])
  const [collapsed, setCollapsed] = useState(false)
  const accent = epicAccent(epicId)

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = stories.findIndex(s => s.id === active.id)
    const newIndex = stories.findIndex(s => s.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    onReorder(arrayMove(stories, oldIndex, newIndex).map(s => s.id))
  }

  // One bordered, rounded card for the WHOLE epic (header + rows), not a
  // narrow label-width "tab" sitting above a much wider body - that mismatch
  // (rounded-t on a 272px box, rounded-b on a multi-thousand-px one right
  // below it) is what made the corners look broken. The header is a row
  // with the exact same two-column split as every StoryRow beneath it, so
  // the card's silhouette is consistent top to bottom.
  return (
    <div className="mb-4" data-testid={`timeline-epic-${epicId}`}>
      <div className="flex">
        <div className="shrink-0 sticky left-0 z-20 bg-bg" style={{ width: LABEL_W }}>
        <button
          type="button"
          onClick={() => setCollapsed(c => !c)}
          className={`box-border flex h-full w-full items-center gap-1.5 px-2 py-1.5 bg-bg-elevated text-[12px] font-semibold text-text cursor-pointer text-left border border-border rounded-tl-lg ${collapsed ? 'rounded-bl-lg' : ''}`}
          data-testid={`timeline-epic-toggle-${epicId}`}
        >
          {collapsed ? <ChevronRight size={13} className="text-muted shrink-0" /> : <ChevronDown size={13} className="text-muted shrink-0" />}
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.bar}`} />
          <span className="truncate">{epicTitle}</span>
          <span className="text-muted font-normal shrink-0">({stories.length})</span>
        </button>
        </div>
        <div className="bg-bg-elevated shrink-0 border-y border-border" style={{ width: scale.totalPx }} />
      </div>
      {!collapsed && (
        <div className="relative">
          <div className="absolute pointer-events-none" style={{ left: LABEL_W, top: 0 }}>
            <DependencyArrows stories={stories} scale={scale} rowIndex={rowIndex} />
          </div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={stories.map(s => s.id)} strategy={verticalListSortingStrategy}>
              <div className="divide-y divide-border">
                {stories.map((story, i) => (
                  <StoryRow
                    key={story.id}
                    story={story}
                    scale={scale}
                    phases={phases}
                    busy={busy}
                    striped={i % 2 === 1}
                    last={i === stories.length - 1}
                    onReschedule={(s, d) => onReschedule(story.id, s, d)}
                    onOpen={() => onOpen(story)}
                    onApprove={mrUrl => onApprove(story.id, mrUrl)}
                    onRequestChanges={mrUrl => onRequestChanges(story.id, mrUrl)}
                    onResumeImplementation={() => onResumeImplementation(story.id)}
                    onResumePlanning={() => onResumePlanning(story.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}

// Fractional ranking: a card dropped between two others gets a rank between
// theirs, so reordering never needs to renumber the whole list. Falls back
// to a fresh integer band at either edge.
export function computeRank(orderedIds: string[], movedId: string, ranksById: Map<string, number | null>): number {
  const idx = orderedIds.indexOf(movedId)
  const before = idx > 0 ? ranksById.get(orderedIds[idx - 1]) : null
  const after = idx < orderedIds.length - 1 ? ranksById.get(orderedIds[idx + 1]) : null
  if (before != null && after != null) return (before + after) / 2
  if (before != null) return before + 1000
  if (after != null) return after - 1000
  return 0
}

function TimelineSkeleton() {
  return (
    <div className="flex-1 flex flex-col gap-3 animate-pulse" data-testid="timeline-loading">
      {[0, 1, 2].map(i => (
        <div key={i} className="flex flex-col gap-1.5">
          <div className="h-5 w-40 rounded bg-bg-elevated" />
          <div className="h-11 w-full rounded-md bg-bg-elevated" />
          <div className="h-11 w-full rounded-md bg-bg-elevated" />
        </div>
      ))}
    </div>
  )
}

export default function TimelinePage() {
  const queryClient = useQueryClient()
  const [openStory, setOpenStory] = useState<BoardStory | null>(null)
  // Opening a story pushes an entry on the HOST's navigation stack (?story=<id> on the same page), so the host's
  // Back arrow and Cmd+[ return to the timeline. A raw history.pushState would not do: the host keeps its own
  // index and would still think there is nothing to go back to. The close button and Escape go through Back too.
  const navigate = useHostNavigate()
  const storyParam = () => new URLSearchParams(window.location.search).get('story')
  const showStory = (story: BoardStory) => {
    const to = `${window.location.pathname}?story=${encodeURIComponent(story.id)}`
    if (navigate) navigate(to)
    else window.history.pushState({ ...(window.history.state ?? {}), trStory: story.id }, '', to)
    setOpenStory(story)
  }
  const closeStory = () => {
    if (storyParam()) window.history.back() // popstate below closes it
    else setOpenStory(null)
  }
  useEffect(() => {
    const onPop = () => { if (!storyParam()) setOpenStory(null) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => {
    if (!openStory) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeStory() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openStory]) // eslint-disable-line react-hooks/exhaustive-deps
  const [learningOpen, setLearningOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [zoom, setZoom] = useState<Zoom>('week')
  const scale = useTimeScale(zoom)
  const scroller = useRef<HTMLDivElement>(null)
  const [labelW, setLabelW] = useState<number>(() => {
    const n = Number(localStorage.getItem(LABEL_KEY))
    return n >= LABEL_MIN && n <= LABEL_MAX ? n : LABEL_DEFAULT
  })
  const [workspace, setWorkspace] = useState<string>(() => localStorage.getItem(WORKSPACE_KEY) ?? '')
  const workspaces = useQuery({ queryKey: ['board', 'projects'], queryFn: projectsApi.list })

  const pickWorkspace = (name: string) => {
    setWorkspace(name)
    localStorage.setItem(WORKSPACE_KEY, name)
  }

  const beginLabelResize = (e: React.PointerEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startW = labelW
    let latest = startW
    const onMove = (ev: PointerEvent) => {
      latest = Math.min(LABEL_MAX, Math.max(LABEL_MIN, startW + ev.clientX - startX))
      setLabelW(latest)
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      localStorage.setItem(LABEL_KEY, String(latest))
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  // Land on today (not on the start of the canvas), like Jira's timeline; the Today button returns here.
  const scrollToToday = (smooth: boolean) => {
    const el = scroller.current
    if (!el) return
    el.scrollTo({ left: Math.max(0, scale.x(startOfDay(new Date())) - 120), behavior: smooth ? 'smooth' : 'auto' })
  }
  const landed = useRef('')

  const phasesQuery = useQuery({ queryKey: ['board', 'phases'], queryFn: boardApi.phases })
  const storiesQuery = useQuery({
    queryKey: ['board', 'stories'],
    queryFn: boardApi.stories,
    refetchInterval: POLL_MS,
  })

  const advanceMutation = useMutation({
    mutationFn: ({ storyId, mrUrl, outcome }: { storyId: string; mrUrl: string; outcome?: 'approved' | 'changes_requested' }) =>
      boardApi.advance(storyId, mrUrl, outcome),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['board', 'stories'] }),
  })
  // The two buttons a human picks from once harvest has posted a
  // RECOMMENDATION (see needsHuman's 'recommendation_pending' reason) -
  // both reset the story's phase back to "pipeline" server-side, so the
  // card simply reappears with "Run next job" available again once this
  // settles, same as any other phase transition.
  const resumeImplementationMutation = useMutation({
    mutationFn: (storyId: string) => boardApi.resumeImplementation(storyId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['board', 'stories'] }),
  })
  const resumePlanningMutation = useMutation({
    mutationFn: (storyId: string) => boardApi.resumePlanning(storyId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['board', 'stories'] }),
  })
  type StoriesData = { stories: BoardStory[]; project_paths: string[] }
  const updateMutation = useMutation({
    mutationFn: ({ storyId, fields }: { storyId: string; fields: Parameters<typeof boardApi.updateStory>[1] }) =>
      boardApi.updateStory(storyId, fields),
    // Optimistic: a dragged bar/row applying its new position only once the
    // `bd update` round-trip (and the subsequent refetch) completes reads as
    // "nothing happened" for however long that takes - `bd` is a real
    // subprocess call, not instant. Patch the cached list immediately so the
    // drop sticks right away; onError rolls it back if the write failed.
    onMutate: async ({ storyId, fields }) => {
      await queryClient.cancelQueries({ queryKey: ['board', 'stories'] })
      const previous = queryClient.getQueryData<StoriesData>(['board', 'stories'])
      queryClient.setQueryData<StoriesData>(['board', 'stories'], old => old && {
        ...old,
        stories: old.stories.map(s => (s.id === storyId ? { ...s, ...fields } : s)),
      })
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['board', 'stories'], context.previous)
    },
    // Also invalidate THIS story's own detail cache, not just the list -
    // the modal's sidebar reads from ['board','detail', id] separately, and
    // without this a drag on the timeline left it showing stale dates until
    // its own poll next happened to fire (same bug class the modal's own
    // editable fields already dodge, since those invalidate both).
    onSettled: (_data, _err, { storyId }) => {
      queryClient.invalidateQueries({ queryKey: ['board', 'stories'] })
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', storyId] })
    },
  })

  const epics = useMemo(() => {
    const stories = (storiesQuery.data?.stories ?? []).filter(s => !workspace || s.workspace === workspace)
    const byEpic = new Map<string, { epicTitle: string; stories: BoardStory[] }>()
    for (const story of stories) {
      if (!byEpic.has(story.epic_id)) byEpic.set(story.epic_id, { epicTitle: story.epic_title, stories: [] })
      byEpic.get(story.epic_id)!.stories.push(story)
    }
    for (const group of byEpic.values()) {
      group.stories.sort((a, b) => {
        const ra = a.rank ?? Infinity
        const rb = b.rank ?? Infinity
        if (ra !== rb) return ra - rb
        return (a.priority ?? 99) - (b.priority ?? 99) || compareText(a.title, b.title)
      })
    }
    return [...byEpic.entries()].map(([epicId, g]) => ({ epicId, ...g }))
  }, [storiesQuery.data, workspace])

  const statusCounts = useMemo(() => {
    const counts = new Map<string, number>()
    const phases = phasesQuery.data?.phases ?? []
    for (const story of (storiesQuery.data?.stories ?? []).filter(x => !workspace || x.workspace === workspace)) {
      const phase = phases.find(p => p.key === story.phase) ?? { key: '', manual: false }
      const st = storyStatus(story, needsHuman(story, phase, story.pending_open_questions, story.recommendation))
      counts.set(st.key, (counts.get(st.key) ?? 0) + 1)
    }
    return counts
  }, [storiesQuery.data, phasesQuery.data, workspace])

  const busy = advanceMutation.isPending || updateMutation.isPending
    || resumeImplementationMutation.isPending || resumePlanningMutation.isPending
  const loading = phasesQuery.isLoading || storiesQuery.isLoading
  useEffect(() => {
    const wanted = storyParam()
    if (!wanted || openStory) return
    const found = (storiesQuery.data?.stories ?? []).find(x => x.id === wanted)
    if (found) setOpenStory(found)
  }, [storiesQuery.data]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (loading || landed.current === zoom) return
    landed.current = zoom
    scrollToToday(false)
  }, [loading, zoom]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleReorder = (epicStories: BoardStory[], movedId: string, orderedIds: string[]) => {
    const ranksById = new Map(epicStories.map(s => [s.id, s.rank]))
    const rank = computeRank(orderedIds, movedId, ranksById)
    updateMutation.mutate({ storyId: movedId, fields: { rank } })
  }

  return (
    <div className="relative box-border h-full flex flex-col p-4 overflow-hidden">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-text flex items-center gap-2">
            <GanttChart size={20} className="text-accent" />
            {i18nT('apps.board.title')}
          </h1>
          <div className="relative">
          <select
            value={workspace}
            onChange={e => pickWorkspace(e.target.value)}
            aria-label={i18nT('apps.board.workspace')}
            title={i18nT('apps.board.workspace')}
            className="cursor-pointer appearance-none rounded-md border border-border bg-bg py-1 pl-2 pr-7 text-[12px] text-text outline-none focus:border-accent"
            data-testid="timeline-workspace"
          >
            <option value="">{i18nT('apps.board.all_workspaces')}</option>
            {(workspaces.data ?? []).map(w => <option key={w.name} value={w.name}>{w.name}</option>)}
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToToday(true)}
            className="cursor-pointer rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover"
            data-testid="timeline-today"
          >
            {i18nT('apps.board.today')}
          </button>
          <div className="flex items-center gap-0.5 bg-bg-elevated rounded-full p-0.5" data-testid="timeline-zoom-toggle">
            {(['week', 'quarter'] as const).map(z => (
              <button
                key={z}
                type="button"
                onClick={() => setZoom(z)}
                className={`text-[11px] px-3 py-1 rounded-full cursor-pointer transition-colors ${zoom === z ? 'bg-accent text-accent-fg' : 'text-muted hover:text-text'}`}
                data-testid={`timeline-zoom-${z}`}
              >
                {i18nT(z === 'week' ? 'apps.board.zoom_week' : 'apps.board.zoom_quarter')}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setLearningOpen(true)}
            className="flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover"
            data-testid="timeline-open-learning"
          >
            <Lightbulb size={13} /> {i18nT('apps.board.learning_title')}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="text-muted hover:text-text cursor-pointer p-1.5 rounded-md hover:bg-bg-hover transition-colors"
            aria-label={i18nT('apps.board.settings')}
            title={i18nT('apps.board.settings')}
            data-testid="timeline-open-settings"
          >
            <Settings size={16} />
          </button>
          <NewStory workspace={workspace} onCreated={() => queryClient.invalidateQueries({ queryKey: ['board', 'stories'] })} />
        </div>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1" data-testid="timeline-legend">
        <span className="text-[11px] font-medium text-muted">{i18nT('apps.board.legend_title')}</span>
        {STORY_STATUSES.map(st => (
          <span key={st.key} className="flex items-center gap-1.5 text-[11px] text-text" data-testid={`timeline-legend-${st.key}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${st.dot}`} />
            {i18nT(st.labelKey)}
            <span className="text-muted">{statusCounts.get(st.key) ?? 0}</span>
          </span>
        ))}
      </div>
      {(phasesQuery.error || storiesQuery.error || updateMutation.error) && (
        <ErrorNotice message={String(phasesQuery.error || storiesQuery.error || updateMutation.error)} />
      )}
      {loading ? (
        <TimelineSkeleton />
      ) : (
        <div className="flex-1 overflow-auto" ref={scroller} style={{ ['--label-w' as string]: `${labelW}px` }}>
         <div style={{ width: `calc(${labelW}px + ${scale.totalPx}px)` }}>
          <div className="sticky top-0 z-30 bg-bg flex">
            <div className="box-border shrink-0 border-r border-border-strong sticky left-0 z-20 bg-bg" style={{ width: LABEL_W }}>
              <div
                role="separator"
                aria-orientation="vertical"
                title={i18nT('apps.board.resize_stories')}
                onPointerDown={beginLabelResize}
                className="absolute right-[-3px] top-0 bottom-0 z-20 w-1.5 cursor-col-resize hover:bg-accent/60 active:bg-accent"
                data-testid="timeline-label-resize"
              />
            </div>
            <TimelineHeader scale={scale} zoom={zoom} />
          </div>
          {epics.length === 0 ? (
            <div className="text-[12px] text-muted px-1 py-4">{i18nT('apps.board.no_stories')}</div>
          ) : (
            epics.map(({ epicId, epicTitle, stories }) => (
              <EpicSection
                key={epicId}
                epicId={epicId}
                epicTitle={epicTitle}
                stories={stories}
                scale={scale}
                phases={phasesQuery.data?.phases ?? []}
                busy={busy}
                onReorder={orderedIds => {
                  const movedId = orderedIds.find((id, i) => stories[i]?.id !== id) ?? orderedIds[0]
                  handleReorder(stories, movedId, orderedIds)
                }}
                onReschedule={(storyId, startDate, dueDate) =>
                  updateMutation.mutate({ storyId, fields: { start_date: startDate, due_date: dueDate } })}
                onOpen={showStory}
                onApprove={(storyId, mrUrl) => advanceMutation.mutate({ storyId, mrUrl, outcome: 'approved' })}
                onRequestChanges={(storyId, mrUrl) => advanceMutation.mutate({ storyId, mrUrl, outcome: 'changes_requested' })}
                onResumeImplementation={storyId => resumeImplementationMutation.mutate(storyId)}
                onResumePlanning={storyId => resumePlanningMutation.mutate(storyId)}
              />
            ))
          )}
          {/* Continues the calendar grid (weekend shading, today line) into
             whatever's left of the viewport instead of trailing into a
             blank void the moment the rows run out - Jira's own timeline
             does the same, the grid reads as the canvas, not as content. */}
          <div className="flex h-[480px]">
            <div className="box-border shrink-0 border-r border-border-strong sticky left-0 z-20 bg-bg" style={{ width: LABEL_W }} />
            <div className="relative isolate shrink-0 overflow-hidden" style={{ width: scale.totalPx }}>
              <WeekendBands scale={scale} height="100%" />
              <TodayLine scale={scale} height="100%" />
            </div>
          </div>
         </div>
        </div>
      )}
      <ProjectSettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <LearningPanel open={learningOpen} onClose={() => setLearningOpen(false)} />
      {openStory && (
        <StoryModal story={openStory} phases={phasesQuery.data?.phases ?? []} onClose={closeStory} />
      )}
    </div>
  );
}
