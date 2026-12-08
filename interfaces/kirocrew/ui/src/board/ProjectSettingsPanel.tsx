import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { projectsApi, type Project } from './projectsApi'
import { i18nT } from '../host/i18n'
import { Btn, Input } from '../host/ui'
import Modal from '../host/Modal'
import ErrorNotice from '../host/ErrorNotice'

/** Projects: a name and the repository each one works in. New story offers these in a list. */
export default function ProjectSettingsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [repo, setRepo] = useState('')
  const query = useQuery({ queryKey: ['board', 'projects'], queryFn: projectsApi.list, enabled: open })
  const save = useMutation({
    mutationFn: (projects: Project[]) => projectsApi.save(projects),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['board', 'projects'] }),
  })
  const projects = query.data ?? []
  const add = () => {
    if (!name.trim() || !repo.trim()) return
    save.mutate([...projects.filter(p => p.name !== name.trim()), { name: name.trim(), repo: repo.trim() }], {
      onSuccess: () => { setName(''); setRepo('') },
    })
  }
  return (
    <Modal open={open} onClose={onClose} title={i18nT('apps.board.project_settings_title')} maxWidth={620} footer={<Btn onClick={onClose}>{i18nT('apps.board.settings_close')}</Btn>}>
      <div className="flex flex-col gap-4">
        <p className="text-[13px] text-muted">{i18nT('apps.board.projects_intro')}</p>
        {(query.error || save.error) && <ErrorNotice message={String(query.error || save.error)} />}
        {projects.length === 0 && !query.isLoading && <div className="text-[13px] text-muted">{i18nT('apps.board.no_projects_in_settings')}</div>}
        {projects.map(p => (
          <div key={p.name} className="flex items-center gap-3 rounded-md border border-border px-3 py-2" data-testid={`board-project-${p.name}`}>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-medium text-text">{p.name}</div>
              <div className="truncate font-mono text-[12px] text-muted">{p.repo}</div>
            </div>
            <button type="button" aria-label={i18nT('apps.board.remove_project')} disabled={save.isPending}
              onClick={() => save.mutate(projects.filter(x => x.name !== p.name))}
              className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-bg-hover hover:text-danger disabled:opacity-50"><Trash2 size={15} /></button>
          </div>
        ))}
        <div className="flex flex-col gap-2 rounded-md border border-dashed border-border p-3">
          <div className="text-[13px] font-medium text-text">{i18nT('apps.board.add_project')}</div>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder={i18nT('apps.board.project_name_placeholder')} />
          <Input value={repo} onChange={e => setRepo(e.target.value)} placeholder={i18nT('apps.board.project_repo_placeholder')} />
          <div className="flex justify-end">
            <Btn primary busy={save.isPending} disabled={!name.trim() || !repo.trim()} onClick={add}><Plus size={13} /> {i18nT('apps.board.add_project_submit')}</Btn>
          </div>
        </div>
      </div>
    </Modal>
  )
}
