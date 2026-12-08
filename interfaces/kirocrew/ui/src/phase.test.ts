import { describe, expect, it } from 'vitest'
import { canApprove, control, needsHuman, stepStatuses, type StorySummary } from './phase'

const base = (over: Partial<StorySummary['pipeline']> = {}, q: string[] = [], approved = false): StorySummary => ({
  id: 'S-1',
  title: 't',
  pipeline: { state: 'idle', step: 'gather', reason: '', running: false, ...over },
  questions: { total: q.length, open: q },
  approved,
})

describe('stepStatuses', () => {
  it('marks earlier steps done, the stored one current, later ones todo', () => {
    const s = stepStatuses('design', 'paused')
    expect([s.gather, s.groom, s.design, s.critique]).toEqual(['done', 'done', 'current', 'todo'])
  })
  it('lists the plan with its reviews and the build with its grape reviews', () => {
    const steps = Object.keys(stepStatuses('gather', 'idle'))
    for (const s of ['challenge', 'reconcile', 'amigo-product', 'amigos-answer', 'handover', 'dev-done']) {
      expect(steps).toContain(s)
    }
  })
  it('marks everything done once the pipeline is done', () => {
    expect(Object.values(stepStatuses('dev-done', 'done')).every((x) => x === 'done')).toBe(true)
  })
  it('falls back to all-todo for an unknown step', () => {
    expect(stepStatuses('nope', 'idle').gather).toBe('todo')
  })
})

describe('needsHuman', () => {
  it('names the open questions first', () => {
    expect(needsHuman(base({ state: 'awaiting_approval', step: 'approval' }, ['Q1', 'Q2']))).toBe('Answer Q1, Q2')
  })
  it('asks for approval once the questions are answered', () => {
    expect(needsHuman(base({ state: 'awaiting_approval', step: 'approval' }))).toBe('Approve the plan')
  })
  it('surfaces a parked story with its reason', () => {
    expect(needsHuman(base({ state: 'needs_human', reason: 'PARKED: {"blocked":2}' }))).toContain('PARKED')
  })
  it('is null while the pipeline is simply running', () => {
    expect(needsHuman(base({ state: 'running', running: true }))).toBeNull()
  })
})

describe('control and approve', () => {
  it('offers pause while running and play when paused', () => {
    expect(control(base({ running: true, state: 'running' }))).toBe('pause')
    expect(control(base({ state: 'paused', step: 'revise' }))).toBe('play')
  })
  it('offers no play while the plan waits for approval, and none when done', () => {
    expect(control(base({ state: 'awaiting_approval', step: 'approval' }))).toBeNull()
    expect(control(base({ state: 'done' }))).toBeNull()
  })
  it('offers play again after approval so the build can start', () => {
    expect(control(base({ state: 'awaiting_approval', step: 'approval' }, [], true))).toBe('play')
  })
  it('allows approving only with every question answered', () => {
    expect(canApprove(base({ state: 'awaiting_approval', step: 'approval' }, ['Q1']))).toBe(false)
    expect(canApprove(base({ state: 'awaiting_approval', step: 'approval' }))).toBe(true)
    expect(canApprove(base({ state: 'awaiting_approval', step: 'approval' }, [], true))).toBe(false)
  })
})
