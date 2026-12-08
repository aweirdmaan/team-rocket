import { describe, expect, it } from 'vitest'
import { i18nT } from './i18n'

describe('i18nT', () => {
  it('returns the English string', () => {
    expect(i18nT('apps.board.new_story')).toBe('New story')
  })
  it('fills {{placeholders}}', () => {
    expect(i18nT('apps.board.attempt_try', { n: 2 })).toBe('Try 2')
  })
  it('picks the plural form from count', () => {
    expect(i18nT('apps.board.task_count', { count: 1 })).toBe('1 task')
    expect(i18nT('apps.board.task_count', { count: 3 })).toBe('3 tasks')
  })
  it('falls back to the key for a missing string', () => {
    expect(i18nT('apps.board.nope')).toBe('apps.board.nope')
  })
})
