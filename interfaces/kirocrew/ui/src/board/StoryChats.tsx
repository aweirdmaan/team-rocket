import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, MessageSquare } from 'lucide-react'
import * as sdk from '@kirocrew/app-sdk'
import { boardApi, type StoryChat } from './boardApi'
import { i18nT } from '../host/i18n'
import ErrorNotice from '../host/ErrorNotice'

// "default" is the host's own assistant: a normal chat, with none of the crew's roles or rules.
const NORMAL_AGENT = 'default'
const AGENTS = ['meowth', 'jessie', 'james'] as const

/** Start a chat about a story with one of the crew, and reopen any chat the story has had. */
export default function StoryChats({ storyId, title, chats }: { storyId: string; title: string; chats: StoryChat[] }) {
  const launcher = sdk.useChatLauncher?.()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')

  const start = useMutation({
    mutationFn: async (agent: string) => {
      if (!launcher?.createChat) throw new Error(i18nT('apps.board.chat_unsupported'))
      const slotKey = `team-rocket-${storyId.toLowerCase().replace(/[^a-z0-9._-]/g, '-')}-${Date.now().toString(36)}`
      const chatTitle = `${storyId}: ${title}`.slice(0, 100)
      const key = await launcher.createChat({ slotKey, agent, title: chatTitle })
      await boardApi.recordChat(storyId, { slot_key: key, agent, title: `${agent === NORMAL_AGENT ? 'chat' : agent} - ${chatTitle}` })
      launcher.openChat({ slotKey: key })
    },
    onError: e => setError(String(e instanceof Error ? e.message : e)),
    onSuccess: () => {
      setError('')
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ['board', 'detail', storyId] })
    },
  })

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-[12px] text-text hover:bg-bg-hover"
        data-testid="board-story-chats"
      >
        <MessageSquare size={13} /> {i18nT('apps.board.chats')} {chats.length > 0 && <span className="text-muted">({chats.length})</span>} <ChevronDown size={12} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-1 flex w-[280px] flex-col gap-1 rounded-lg border border-border bg-bg-elevated p-2 shadow-lg">
          <div className="px-1 text-[11px] font-medium text-muted">{i18nT('apps.board.chat_new')}</div>
          <button type="button" disabled={start.isPending} onClick={() => start.mutate(NORMAL_AGENT)}
            className="cursor-pointer rounded-md px-2 py-1 text-left text-[12px] text-text hover:bg-bg-hover disabled:opacity-50" data-testid="board-chat-new-normal">
            {i18nT('apps.board.chat_normal')}
          </button>
          <div className="px-1 pt-1 text-[11px] font-medium text-muted">{i18nT('apps.board.chat_crew')}</div>
          {AGENTS.map(a => (
            <button key={a} type="button" disabled={start.isPending} onClick={() => start.mutate(a)}
              className="cursor-pointer rounded-md px-2 py-1 text-left text-[12px] text-text hover:bg-bg-hover disabled:opacity-50" data-testid={`board-chat-new-${a}`}>
              {i18nT('apps.board.chat_with', { agent: a })}
            </button>
          ))}
          <div className="mt-1 border-t border-border px-1 pt-1 text-[11px] font-medium text-muted">{i18nT('apps.board.chat_previous')}</div>
          {chats.length === 0 && <div className="px-2 py-1 text-[12px] text-muted">{i18nT('apps.board.chat_none')}</div>}
          {[...chats].reverse().map(c => (
            <button key={c.slot_key} type="button" onClick={() => { launcher?.openChat({ slotKey: c.slot_key }); setOpen(false) }}
              className="cursor-pointer truncate rounded-md px-2 py-1 text-left text-[12px] text-text hover:bg-bg-hover" title={c.title}>
              {c.title}
            </button>
          ))}
          {error && <ErrorNotice message={error} />}
        </div>
      )}
    </div>
  )
}
