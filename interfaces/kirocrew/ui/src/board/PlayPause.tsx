import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Pause, Play } from 'lucide-react'
import { boardApi, type BoardStory } from './boardApi'
import { i18nT } from '../host/i18n'

/** Per-story play and pause. Play starts or resumes the pipeline at the step it stopped on; pause stops after the turn in flight. */
export default function PlayPause({ story, size = 14 }: { story: BoardStory; size?: number }) {
  const queryClient = useQueryClient()
  const running = story.current_run?.status === 'running'
  const finished = story.phase === 'done'
  const mutation = useMutation({
    mutationFn: () => (running ? boardApi.pause(story.id) : boardApi.run(story.id)),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['board', 'stories'] })
      queryClient.invalidateQueries({ queryKey: ['board', 'history', story.id] })
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', story.id] })
    },
  })
  if (finished) return null
  const label = i18nT(running ? 'apps.board.pause' : 'apps.board.play')
  return (
    <button
      type="button"
      onClick={e => { e.stopPropagation(); mutation.mutate() }}
      disabled={mutation.isPending}
      title={mutation.error ? String(mutation.error) : label}
      aria-label={label}
      className={`shrink-0 cursor-pointer rounded-md p-1 hover:bg-bg-hover disabled:opacity-50 ${mutation.error ? 'text-danger' : running ? 'text-accent' : 'text-muted hover:text-text'}`}
      data-testid={`board-play-pause-${story.id}`}
    >
      {mutation.isPending ? <Loader2 size={size} className="animate-spin" /> : running ? <Pause size={size} /> : <Play size={size} />}
    </button>
  )
}
