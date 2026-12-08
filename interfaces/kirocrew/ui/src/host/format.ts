type DateFieldOptions = Intl.DateTimeFormatOptions

/** A date's fields in UTC, so a timeline column never shifts with the viewer's timezone. */
export function fmtDateFields(value: Date | string | number | null | undefined, options: DateFieldOptions): string {
  if (value === null || value === undefined) return ''
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(d)
}

export function compareText(a: string, b: string): number {
  return a.localeCompare(b)
}
