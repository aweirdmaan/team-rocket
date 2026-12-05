// Pure view logic for the Timeline: no SDK imports, so it is unit-tested.

export type PipelineState =
  | 'idle' | 'running' | 'paused' | 'awaiting_approval' | 'needs_human' | 'failed' | 'done'

export interface StorySummary {
  id: string
  title: string
  pipeline: { state: PipelineState; step: string; reason: string; running: boolean }
  questions: { total: number; open: string[] }
  approved: boolean
}

export const STEPS = [
  'gather', 'discover', 'groom', 'design', 'critique', 'revise', 'specs', 'grapes',
  'approval', 'handover', 'implement', 'verify', 'fix', 'confirm', 'pr', 'report', 'retro',
] as const

export type StepStatus = 'done' | 'current' | 'todo'

/** Every step before the stored one is done; the stored one is current (play resumes there). */
export function stepStatuses(step: string, state: PipelineState): Record<string, StepStatus> {
  const at = STEPS.indexOf(step as (typeof STEPS)[number])
  const out: Record<string, StepStatus> = {}
  STEPS.forEach((s, i) => {
    out[s] = state === 'done' ? 'done' : i < at ? 'done' : i === at ? 'current' : 'todo'
  })
  return out
}

/** What a person must do next, or null when nothing is waiting on them. */
export function needsHuman(s: StorySummary): string | null {
  const { state, reason } = s.pipeline
  if (state === 'needs_human' || state === 'failed') return reason || 'The pipeline stopped; open the story.'
  if (state === 'awaiting_approval') {
    if (s.questions.open.length > 0) return `Answer ${s.questions.open.join(', ')}`
    return s.approved ? null : 'Approve the plan'
  }
  return null
}

/** The primary control for a story's pipeline (decision D6: per story). */
export function control(s: StorySummary): 'play' | 'pause' | null {
  if (s.pipeline.running) return 'pause'
  if (s.pipeline.state === 'done') return null
  if (s.pipeline.state === 'awaiting_approval' && !s.approved) return null
  return 'play'
}

export function canApprove(s: StorySummary): boolean {
  return s.pipeline.state === 'awaiting_approval' && !s.approved && s.questions.open.length === 0
}
