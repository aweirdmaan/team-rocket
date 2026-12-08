import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, ChevronRight, FileText, NotebookPen } from 'lucide-react'
import { boardApi, type Artifact } from './boardApi'
import MarkdownRenderer from '../host/MarkdownRenderer'
import ErrorNotice from '../host/ErrorNotice'
import { i18nT } from '../host/i18n'

function Doc({ storyId, artifact }: { storyId: string; artifact: Artifact }) {
  const [open, setOpen] = useState(false)
  const body = useQuery({
    queryKey: ['board', 'artifact', storyId, artifact.path, artifact.updated_at],
    queryFn: () => boardApi.artifact(storyId, artifact.path),
    enabled: open,
  })
  return (
    <div className="rounded-md border border-border" data-testid={`board-doc-${artifact.name}`}>
      <button type="button" onClick={() => setOpen(o => !o)}
        className="flex w-full cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-left text-[12px] text-text hover:bg-bg-hover">
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        <FileText size={12} className="text-muted" />
        <span className="font-medium">{artifact.path.split('/').pop()}</span>
        {artifact.path.includes('/') && <span className="text-muted">{artifact.path.slice(0, artifact.path.lastIndexOf('/') + 1)}</span>}
        <span className="ml-auto text-muted">{Math.max(1, Math.round(artifact.size / 1024))} KB</span>
      </button>
      {open && (
        <div className="border-t border-border px-3 py-2 text-[13px]">
          {body.error ? <ErrorNotice message={String(body.error)} /> : body.data ? <MarkdownRenderer content={body.data.text} /> : <span className="text-muted">…</span>}
        </div>
      )}
    </div>
  )
}

/** What the plan produced: the work item's documents, and the decisions the agents logged on the epic. */
export default function PlanDocs({ storyId, running }: { storyId: string; running: boolean }) {
  const [open, setOpen] = useState(false)
  const poll = running ? 4000 : false
  const docs = useQuery({ queryKey: ['board', 'artifacts', storyId], queryFn: () => boardApi.artifacts(storyId), refetchInterval: poll })
  const notes = useQuery({ queryKey: ['board', 'notes', storyId], queryFn: () => boardApi.notes(storyId), refetchInterval: poll })
  const list = docs.data?.artifacts ?? []
  const logged = notes.data?.notes ?? []
  if (list.length === 0 && logged.length === 0) return null
  return (
    <section data-testid="board-plan-docs">
      <button type="button" onClick={() => setOpen(o => !o)} className="mb-2 flex cursor-pointer items-center gap-1 text-[12px] font-medium text-muted hover:text-text">
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        {i18nT('apps.board.plan_docs_title', { docs: list.length, notes: logged.length })}
      </button>
      {open && (
        <div className="flex flex-col gap-1.5">
          {list.map(a => <Doc key={a.path} storyId={storyId} artifact={a} />)}
          {logged.length > 0 && (
            <div className="mt-2 flex flex-col gap-1.5" data-testid="board-agent-notes">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-muted"><NotebookPen size={12} />{i18nT('apps.board.agent_notes_title', { epic: notes.data?.epic ?? '' })}</div>
              {logged.map(n => (
                <div key={n.id} className="rounded-md border border-border px-3 py-2 text-[13px]">
                  <div className="mb-1 text-[11px] text-muted">{n.author} · {n.created_at}</div>
                  <MarkdownRenderer content={n.text} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
