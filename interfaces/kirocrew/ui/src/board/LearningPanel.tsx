import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, X } from 'lucide-react'
import { learningApi } from './learningApi'
import { i18nT } from '../host/i18n'
import { Btn } from '../host/ui'
import Modal from '../host/Modal'
import ErrorNotice from '../host/ErrorNotice'

/** The crew's learning proposals: approve one and it becomes a lesson, reject it and it is closed. */
export default function LearningPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient()
  const list = useQuery({ queryKey: ['board', 'proposals'], queryFn: learningApi.list, enabled: open, refetchInterval: open ? 5000 : false })
  const decide = useMutation({
    mutationFn: ({ id, verdict }: { id: string; verdict: 'approve' | 'reject' }) => learningApi.decide(id, verdict),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['board', 'proposals'] }),
  })
  return (
    <Modal open={open} onClose={onClose} title={i18nT('apps.board.learning_title')} maxWidth={620} footer={<Btn onClick={onClose}>{i18nT('apps.board.close')}</Btn>}>
      <div className="flex flex-col gap-3">
        <p className="text-[12px] text-muted">{i18nT('apps.board.learning_intro')}</p>
        {(list.error || decide.error) && <ErrorNotice message={String(list.error || decide.error)} />}
        {list.data?.length === 0 && <div className="text-[12px] text-muted">{i18nT('apps.board.learning_none')}</div>}
        {list.data?.map(p => (
          <div key={p.id} className="rounded-md border border-border p-3" data-testid={`board-proposal-${p.id}`}>
            <div className="text-[13px] font-medium text-text">{p.title}</div>
            {p.description && <div className="mt-1 whitespace-pre-wrap text-[12px] text-muted">{p.description}</div>}
            <div className="mt-2 flex justify-end gap-2">
              <Btn danger disabled={decide.isPending} onClick={() => decide.mutate({ id: p.id, verdict: 'reject' })}><X size={13} /> {i18nT('apps.board.learning_reject')}</Btn>
              <Btn primary disabled={decide.isPending} onClick={() => decide.mutate({ id: p.id, verdict: 'approve' })}><Check size={13} /> {i18nT('apps.board.learning_approve')}</Btn>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  )
}
