import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { boardApi, type BoardStory } from './boardApi'
import ErrorNotice from '../host/ErrorNotice'
import { i18nT } from '../host/i18n'

/** Send a story back to an earlier stage: replanning (reads new notes and answers) or the approval check. */
export default function RestartMenu({ story }: { story: BoardStory }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const running = story.current_run?.status === 'running'
  const restart = useMutation({
    mutationFn: (to: 'planning' | 'implementation') => (to === 'planning' ? boardApi.resumePlanning(story.id) : boardApi.resumeImplementation(story.id)),
    onSettled: () => {
      setOpen(false)
      for (const k of ['stories', 'history', 'detail', 'artifacts', 'notes']) queryClient.invalidateQueries({ queryKey: ['board', k] })
    },
  })
  const item = 'cursor-pointer rounded-md px-2 py-1.5 text-left text-[12px] text-text hover:bg-bg-hover disabled:opacity-50'
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(o => !o)} data-testid="board-restart"
        className="flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover">
        <RotateCcw size={13} /> {i18nT('apps.board.restart')} <ChevronDown size={12} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-1 flex w-[300px] flex-col gap-0.5 rounded-lg border border-border bg-bg-elevated p-1.5 shadow-lg">
          {running && <div className="px-2 py-1 text-[11px] text-muted">{i18nT('apps.board.restart_pause_first')}</div>}
          <button type="button" disabled={running || restart.isPending} onClick={() => restart.mutate('planning')} className={item} data-testid="board-restart-planning">
            {i18nT('apps.board.loop_to_planning')}
            <div className="text-[11px] text-muted">{i18nT('apps.board.restart_planning_hint')}</div>
          </button>
          <button type="button" disabled={running || restart.isPending} onClick={() => restart.mutate('implementation')} className={item} data-testid="board-restart-implementation">
            {i18nT('apps.board.loop_to_implementation')}
            <div className="text-[11px] text-muted">{i18nT('apps.board.restart_implementation_hint')}</div>
          </button>
          {restart.error && <ErrorNotice message={String(restart.error)} />}
        </div>
      )}
    </div>
  )
}
