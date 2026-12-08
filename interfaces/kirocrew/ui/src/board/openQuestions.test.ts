import { describe, expect, it } from 'vitest'
import { extractOpenQuestions, findPendingOpenQuestions, formatAnswers } from './openQuestions'

describe('open questions', () => {
  const body = '1. first?\n2. second?\n\n---\nanswer below'
  it('reads the numbered list under the heading', () => {
    expect(extractOpenQuestions(`## OPEN QUESTIONS\n${body}`).map(q => q.number)).toEqual([1, 2])
  })
  it('recognises the heading with a suffix', () => {
    expect(extractOpenQuestions(`## OPEN QUESTIONS (after re-plan)\n${body}`)).toHaveLength(2)
    expect(extractOpenQuestions(`OPEN QUESTIONS - round 2\n${body}`)).toHaveLength(2)
  })
  it('does not take another heading that merely starts with the words', () => {
    expect(extractOpenQuestions(`## OPEN QUESTIONSX\n${body}`)).toHaveLength(0)
  })
  it('is pending only while the last comment is the questions', () => {
    const q = { id: 'c1', author: 'a', text: `## OPEN QUESTIONS\n${body}`, created_at: '' }
    expect(findPendingOpenQuestions([q])).toHaveLength(2)
    expect(findPendingOpenQuestions([q, { ...q, id: 'c2', text: 'Answers' }])).toBeNull()
  })
  it('formats answers in the shape the backend reads', () => {
    expect(formatAnswers([{ number: 1, text: 'a' }, { number: 2, text: 'b' }], { 1: 'yes' })).toBe('Answers to the open questions:\n\n1. yes')
  })
})
