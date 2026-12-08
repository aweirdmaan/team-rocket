import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Copy, Loader2 } from 'lucide-react'
import { boardApi, type LogEntry } from './boardApi'
import { i18nT } from '../host/i18n'
import ErrorNotice from '../host/ErrorNotice'

const LEVELS = ['debug', 'info', 'warn', 'error'] as const
type Level = (typeof LEVELS)[number]

// One colour family per level: the chip, the level tag and the row's edge all use it.
const TONE: Record<Level, { text: string; edge: string; row: string; chipOn: string }> = {
  debug: { text: 'text-muted', edge: 'border-l-border', row: '', chipOn: 'border-border-strong text-text bg-bg-hover' },
  info: { text: 'text-accent', edge: 'border-l-accent', row: '', chipOn: 'border-accent text-accent bg-accent/10' },
  warn: { text: 'text-warn', edge: 'border-l-warn', row: 'bg-warn/5', chipOn: 'border-warn text-warn bg-warn/10' },
  error: { text: 'text-danger', edge: 'border-l-danger', row: 'bg-danger/10', chipOn: 'border-danger text-danger bg-danger/10' },
}
const levelOf = (l: string): Level => ((LEVELS as readonly string[]).includes(l) ? (l as Level) : 'info')

function clock(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour12: false })
}

/** The story's log like an application's: leveled, coloured, filterable by level, step and text, following new lines. */
export default function LogViewer({ story, step, iteration, running, showTry = false }: { story: string; step: string; iteration: number | null; running: boolean; showTry?: boolean }) {
  const [on, setOn] = useState<Record<Level, boolean>>({ debug: false, info: true, warn: true, error: true })
  const [text, setText] = useState('')
  const [wholeStory, setWholeStory] = useState(false)
  const [follow, setFollow] = useState(true)
  const box = useRef<HTMLDivElement>(null)

  const scoped = wholeStory ? '' : step
  const query = useQuery({
    queryKey: ['board', 'logs', story, scoped, wholeStory ? null : iteration],
    queryFn: () => boardApi.logs(story, scoped, wholeStory ? null : iteration),
    refetchInterval: running ? 2000 : false,
  })
  const entries = query.data?.entries ?? []
  const counts = useMemo(() => {
    const c: Record<Level, number> = { debug: 0, info: 0, warn: 0, error: 0 }
    for (const e of entries) c[levelOf(e.level)]++
    return c
  }, [entries])
  const needle = text.trim().toLowerCase()
  const shown = useMemo(
    () => entries.filter(e => on[levelOf(e.level)] && (!needle || e.msg.toLowerCase().includes(needle) || e.step.toLowerCase().includes(needle))),
    [entries, on, needle],
  )

  useEffect(() => {
    const el = box.current
    if (follow && el) el.scrollTop = el.scrollHeight
  }, [shown.length, follow])

  const copy = () => {
    const out = shown.map((e: LogEntry) => `${e.at} ${levelOf(e.level).toUpperCase().padEnd(5)} ${e.step ? `[${e.step}] ` : ''}${e.msg}`).join('\n')
    void navigator.clipboard?.writeText(out)
  }

  return (
    <div className="flex flex-col gap-2" data-testid="board-log-viewer">
      <div className="flex flex-wrap items-center gap-1.5">
        {LEVELS.map(l => (
          <button
            key={l}
            type="button"
            onClick={() => setOn(o => ({ ...o, [l]: !o[l] }))}
            aria-pressed={on[l]}
            className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${on[l] ? TONE[l].chipOn : 'border-border text-muted opacity-60 hover:opacity-100'}`}
            data-testid={`board-log-level-${l}`}
          >
            {l} <span className="opacity-70">{counts[l]}</span>
          </button>
        ))}
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={i18nT('apps.board.log_search')}
          className="min-w-[120px] flex-1 rounded-md border border-border bg-bg px-2 py-1 text-[11px] text-text outline-none focus:border-accent"
          data-testid="board-log-search"
        />
        <label className="flex cursor-pointer items-center gap-1 text-[11px] text-muted">
          <input type="checkbox" checked={wholeStory} onChange={e => setWholeStory(e.target.checked)} />
          {i18nT('apps.board.log_whole_story')}
        </label>
        <label className="flex cursor-pointer items-center gap-1 text-[11px] text-muted">
          <input type="checkbox" checked={follow} onChange={e => setFollow(e.target.checked)} />
          {i18nT('apps.board.log_follow')}
        </label>
        <button type="button" onClick={copy} title={i18nT('apps.board.log_copy')} aria-label={i18nT('apps.board.log_copy')}
          className="cursor-pointer rounded-md p-1 text-muted hover:bg-bg-hover hover:text-text"><Copy size={13} /></button>
        {running && <Loader2 size={12} className="animate-spin text-accent" />}
      </div>
      {query.error && <ErrorNotice message={String(query.error)} />}
      <div ref={box} className="max-h-96 min-h-[96px] resize-y overflow-auto rounded-md border border-border bg-bg font-mono text-[11px] leading-relaxed" data-testid="board-log-lines">
        {shown.length === 0 ? (
          <div className="px-3 py-2 text-muted">{entries.length === 0 ? i18nT('apps.board.no_log_yet') : i18nT('apps.board.log_filtered_out')}</div>
        ) : shown.map((e, i) => {
          const lv = levelOf(e.level)
          return (
            <div key={i} className={`flex gap-2 border-l-2 px-2 py-0.5 ${TONE[lv].edge} ${TONE[lv].row}`}>
              <span className="shrink-0 text-muted">{clock(e.at)}</span>
              <span className={`w-10 shrink-0 font-semibold uppercase ${TONE[lv].text}`}>{lv}</span>
              {showTry && !wholeStory && e.try !== null && <span className="shrink-0 text-muted">#{e.try + 1}</span>}
              {wholeStory && e.step && <span className="shrink-0 text-muted">[{e.step}]</span>}
              <span className="min-w-0 flex-1 whitespace-pre-wrap break-words text-text">{e.msg}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
