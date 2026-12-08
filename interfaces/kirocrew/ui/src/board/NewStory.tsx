import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, Plus } from 'lucide-react'
import { boardApi } from './boardApi'
import { projectsApi } from './projectsApi'
import { i18nT } from '../host/i18n'
import { Btn, Input } from '../host/ui'
import Modal from '../host/Modal'
import ErrorNotice from '../host/ErrorNotice'

const OTHER = '__other__'

/** Starts a story: a Jira key or a description, and the project (repository) the pipeline works in. */
export default function NewStory({ onCreated, workspace }: { onCreated: () => void; workspace: string }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [project, setProject] = useState(OTHER)
  const [repo, setRepo] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const projects = useQuery({ queryKey: ['board', 'projects'], queryFn: projectsApi.list, enabled: open })
  const list = projects.data ?? []

  // Preselect the first configured project once the list arrives.
  useEffect(() => {
    if (open && project === OTHER && list.length > 0) setProject(list.find(p => p.name === workspace)?.name ?? list[0].name)
  }, [open, list.length, workspace]) // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = project === OTHER ? repo.trim() : list.find(p => p.name === project)?.repo ?? ''

  const start = async () => {
    setBusy(true)
    setError('')
    try {
      await boardApi.createStory(text.trim(), chosen, project === OTHER ? undefined : project)
      setText('')
      setRepo('')
      setOpen(false)
      onCreated()
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Btn primary onClick={() => setOpen(true)} data-testid="timeline-new-story">
        <Plus size={13} /> {i18nT('apps.board.new_story')}
      </Btn>
      <Modal open={open} onClose={() => setOpen(false)} title={i18nT('apps.board.new_story')} maxWidth={640}
        footer={<>
          <Btn onClick={() => setOpen(false)} disabled={busy}>{i18nT('apps.board.edit_cancel')}</Btn>
          <Btn primary onClick={start} busy={busy} disabled={!text.trim()}>{i18nT('apps.board.new_story_start')}</Btn>
        </>}>
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-text">{i18nT('apps.board.new_story_what')}</span>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              rows={8}
              autoFocus
              placeholder={i18nT('apps.board.new_story_text_placeholder')}
              className="min-h-[160px] w-full resize-y rounded-md border border-border bg-bg px-3 py-2 text-[14px] text-text outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-text">{i18nT('apps.board.new_story_project')}</span>
            <div className="relative">
            <select
              value={project}
              onChange={e => setProject(e.target.value)}
              className="w-full appearance-none rounded-md border border-border bg-bg py-2 pl-3 pr-10 text-[14px] text-text outline-none focus:border-accent"
            >
              {list.map(p => <option key={p.name} value={p.name}>{p.name} - {p.repo}</option>)}
              <option value={OTHER}>{i18nT('apps.board.new_story_other_repo')}</option>
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            </div>
          </label>
          {project === OTHER && (
            <Input value={repo} onChange={e => setRepo(e.target.value)} placeholder={i18nT('apps.board.new_story_repo_placeholder')} />
          )}
          {error && <ErrorNotice message={error} />}
        </div>
      </Modal>
    </>
  )
}
