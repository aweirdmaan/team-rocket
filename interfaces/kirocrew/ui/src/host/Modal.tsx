import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { i18nT } from './i18n'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  ariaLabel?: string
  footer?: ReactNode
  headerActions?: ReactNode
  maxWidth?: number
  children: ReactNode
}

export default function Modal({ open, onClose, title, ariaLabel, footer, headerActions, maxWidth = 640, children }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div role="dialog" aria-modal="true" aria-label={ariaLabel} className="flex max-h-[90vh] w-full flex-col rounded-lg border border-border bg-bg-elevated shadow-lg" style={{ maxWidth }}>
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <div className="min-w-0 flex-1 text-[14px] font-semibold text-text">{title}</div>
          {headerActions}
          <button type="button" aria-label={i18nT('apps.board.close')} onClick={onClose} className="cursor-pointer rounded-md p-1 text-muted hover:bg-bg-hover hover:text-text"><X size={16} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-4 py-3">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-border px-4 py-3">{footer}</div>}
      </div>
    </div>
  )
}
