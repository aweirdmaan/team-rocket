// The host provides @kirocrew/app-sdk at runtime; only the pieces this app uses are typed here.
declare module '@kirocrew/app-sdk' {
  export interface ChatLauncher {
    createChat?: (options: { slotKey: string; agent: string; title?: string }) => Promise<string>
    openChat: (options: { slotKey: string }) => void
  }
  export function useChatLauncher(): ChatLauncher
  /** Pushes an entry on the host's own navigation stack (what Back and Cmd+[ read). */
  export function useNavigate(): (to: string) => void
}
