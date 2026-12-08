/** The crew's learning proposals: retro and review file them, a person approves or rejects each one. */
const BASE = '/api/apps/team-rocket'

export interface Proposal {
  id: string
  title: string
  description?: string
}

export const learningApi = {
  list: async (): Promise<Proposal[]> => {
    const r = await fetch(`${BASE}/proposals`, { credentials: 'same-origin' })
    if (!r.ok) throw new Error(`GET /proposals → ${r.status}`)
    return ((await r.json()) as { proposals: Proposal[] }).proposals
  },
  decide: async (id: string, verdict: 'approve' | 'reject'): Promise<void> => {
    const r = await fetch(`${BASE}/proposals/${encodeURIComponent(id)}/${verdict}`, {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}',
    })
    if (!r.ok) throw new Error(((await r.json().catch(() => null)) as { error?: string } | null)?.error || `${verdict} → ${r.status}`)
  },
}
