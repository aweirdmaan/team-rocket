import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import TimelinePage from './board/TimelinePage'
import css from './styles.css?inline'

// The host compiles Tailwind from its own sources only, so the board's utility classes ship in
// this bundle and are added to the page once.
const STYLE_ID = 'team-rocket-board-css'
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.textContent = css
  document.head.appendChild(el)
}

export default function Board() {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } } }))
  return (
    <QueryClientProvider client={client}>
      <TimelinePage />
    </QueryClientProvider>
  )
}
