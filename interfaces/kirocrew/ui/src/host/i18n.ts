import en from './en.json'

const CATALOG = en as Record<string, string>

/** English strings for the board's keys. `{{name}}` is filled from `vars`; a numeric `count` picks the `_one` or `_other` form. */
export function i18nT(key: string, vars?: Record<string, unknown>): string {
  let text = CATALOG[key]
  if (text === undefined && typeof vars?.count === 'number') {
    text = CATALOG[`${key}_${vars.count === 1 ? 'one' : 'other'}`]
  }
  text = text ?? key
  if (!vars) return text
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name: string) => (name in vars ? String(vars[name]) : ''))
}
