/** The projects a story can work in: a name and the repository (a local path or a clone URL), kept in the app's own config. */
const CONFIG = '/api/apps/team-rocket/config'

export interface Project {
  name: string
  repo: string
}

async function readConfig(): Promise<Record<string, unknown>> {
  const r = await fetch(CONFIG, { credentials: 'same-origin' })
  if (!r.ok) throw new Error(`GET /config → ${r.status}`)
  const data = (await r.json()) as unknown
  return data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
}

export const projectsApi = {
  list: async (): Promise<Project[]> => {
    const raw = (await readConfig()).projects
    if (!Array.isArray(raw)) return []
    return raw.filter((p): p is Project => !!p && typeof (p as Project).name === 'string' && typeof (p as Project).repo === 'string')
  },
  // The whole config file is replaced on PUT, so read it, change `projects`, and write every key back.
  save: async (projects: Project[]): Promise<void> => {
    const next = { ...(await readConfig()), projects }
    const r = await fetch(CONFIG, {
      method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next),
    })
    if (!r.ok) throw new Error(((await r.json().catch(() => null)) as { error?: string } | null)?.error || `PUT /config → ${r.status}`)
  },
}
