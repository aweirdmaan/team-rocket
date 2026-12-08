import type { BoardStory } from './boardApi'
import type { NeedsHumanReason } from './needsHuman'

/**
 * The one place a story's status is decided: its label, and the colour its bar, its row pill and the legend
 * all share. Class names are written out in full so Tailwind finds them.
 */
export type StoryStatusKey =
  | 'answer_needed' | 'needs_attention' | 'pick_path' | 'ready_review'
  | 'running' | 'paused' | 'not_started' | 'done'

export interface StoryStatus {
  key: StoryStatusKey
  labelKey: string
  bar: string // the schedule bar's fill
  dot: string // the legend swatch
  pill: string // the badge on the row
}

export const STORY_STATUSES: StoryStatus[] = [
  { key: 'answer_needed', labelKey: 'apps.board.needs_human_open_questions', bar: 'bg-warn', dot: 'bg-warn', pill: 'bg-warn/15 text-warn' },
  { key: 'needs_attention', labelKey: 'apps.board.needs_human_gate_failed', bar: 'bg-danger', dot: 'bg-danger', pill: 'bg-danger/15 text-danger' },
  { key: 'pick_path', labelKey: 'apps.board.needs_human_recommendation_pending', bar: 'bg-orange-500', dot: 'bg-orange-500', pill: 'bg-orange-500/15 text-orange-400' },
  { key: 'ready_review', labelKey: 'apps.board.needs_human_manual_review', bar: 'bg-accent', dot: 'bg-accent', pill: 'bg-accent/15 text-accent' },
  { key: 'running', labelKey: 'apps.board.status_running', bar: 'bg-info', dot: 'bg-info', pill: 'bg-info/15 text-info' },
  { key: 'paused', labelKey: 'apps.board.status_paused', bar: 'bg-slate-500', dot: 'bg-slate-500', pill: 'bg-slate-500/20 text-slate-300' },
  { key: 'not_started', labelKey: 'apps.board.status_not_started', bar: 'bg-muted/50', dot: 'bg-muted/50', pill: 'bg-muted/15 text-muted' },
  { key: 'done', labelKey: 'apps.board.status_done', bar: 'bg-ok', dot: 'bg-ok', pill: 'bg-ok/15 text-ok' },
]

const BY_KEY = new Map(STORY_STATUSES.map(s => [s.key, s]))

const HUMAN: Record<NeedsHumanReason, StoryStatusKey> = {
  open_questions: 'answer_needed',
  gate_failed: 'needs_attention',
  recommendation_pending: 'pick_path',
  manual_review: 'ready_review',
}

export function storyStatus(story: Pick<BoardStory, 'phase' | 'current_run'>, human: NeedsHumanReason | null): StoryStatus {
  let key: StoryStatusKey
  if (human) key = HUMAN[human]
  else if (story.phase === 'done') key = 'done'
  else {
    const s = story.current_run?.status
    key = s === 'running' ? 'running' : s === 'paused' ? 'paused' : s === 'failed' ? 'needs_attention' : 'not_started'
  }
  return BY_KEY.get(key)!
}
