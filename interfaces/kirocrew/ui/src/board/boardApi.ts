/**
 * The Timeline's API client. The screens were written for a beads board; team-rocket serves the same shapes
 * from its own stories and pipeline under `/api/apps/team-rocket/board/*` (see backend/board_api.py). A
 * dedicated fetch wrapper, with the owner's dashboard session cookie, because the app's routes sit behind the
 * same owner gate as every other write.
 */

const CORE_API_BASE = '/api/apps/team-rocket/board'

async function coreGet<T>(path: string): Promise<T> {
  const r = await fetch(`${CORE_API_BASE}${path}`, { credentials: 'same-origin' })
  if (!r.ok) throw new Error(`GET ${path} → ${r.status}`)
  return r.json() as Promise<T>
}

async function corePost<T>(path: string, body?: unknown, method: 'POST' | 'DELETE' | 'PUT' = 'POST'): Promise<T> {
  const r = await fetch(`${CORE_API_BASE}${path}`, {
    method,
    credentials: 'same-origin',
    ...(body !== undefined
      ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : {}),
  })
  if (!r.ok) {
    const errBody = await r.json().catch(() => null)
    throw new Error(errBody?.error || `${method} ${path} → ${r.status}`)
  }
  return r.json() as Promise<T>
}

export interface PipelineGraph {
  depends_on: Record<string, string[]>
  extra: string[]
  loops: { from: string; to: string; label?: string }[]
  /** SDLC name shown for each step. */
  labels?: Record<string, string>
  /** The groups the board folds steps into: every step is in exactly one. */
  stages?: { key: string; label: string; steps: string[] }[]
}

export interface PhaseDef {
  key: string
  label: string
  tasks: string[]
  manual: boolean
  graph?: PipelineGraph | null
}

export interface RunRecord {
  phase: string
  task_key: string
  iteration: number
  task_id: string | null
  status: string
  started_at: string
  finished_at: string | null
}

export interface Artifact { path: string; name: string; group: string; size: number; updated_at: string }
export interface AgentNote { id: string; author: string; text: string; created_at: string }
export interface LogEntry {
  at: string
  level: string
  step: string
  try: number | null
  msg: string
}

export interface BoardStory {
  id: string
  workspace?: string
  title: string
  status: string
  epic_id: string
  epic_title: string
  project_path: string
  phase: string | null
  phase_label: string
  current_run: RunRecord | null
  priority: number | null
  owner: string
  pending_open_questions: boolean
  recommendation: string | null
  start_date: string | null
  due_date: string | null
  rank: number | null
  story_points: number | null
  depends_on: string[]
}

export interface StoryHistory {
  current_run: RunRecord | null
  history: RunRecord[]
}

export interface BeadsComment {
  id: string
  author: string
  text: string
  created_at: string
}

export interface StoryDetail {
  id: string
  title: string
  description: string
  status: string
  issue_type: string
  priority: number | null
  owner: string
  created_at: string
  updated_at: string
  comments: BeadsComment[]
  start_date: string | null
  due_date: string | null
  rank: number | null
  story_points: number | null
  depends_on: string[]
  chats?: StoryChat[]
}

export interface StoryChat {
  slot_key: string
  agent: string
  title: string
  created_at: string
}

export interface UpdateStoryFields {
  title?: string
  description?: string
  start_date?: string
  due_date?: string
  rank?: number
  priority?: number
  story_points?: number
}

export const boardApi = {
  phases: () => coreGet<{ phases: PhaseDef[] }>('/phases'),
  stories: () => coreGet<{ stories: BoardStory[]; project_paths: string[] }>('/stories'),
  history: (storyId: string) => coreGet<StoryHistory>(`/stories/${encodeURIComponent(storyId)}/history`),
  log: (storyId: string, taskId: string) =>
    coreGet<{ running: boolean; text: string }>(`/stories/${encodeURIComponent(storyId)}/log?task_id=${encodeURIComponent(taskId)}`),
  logs: (storyId: string, step: string, iteration: number | null) =>
    coreGet<{ entries: LogEntry[]; running: boolean }>(
      `/stories/${encodeURIComponent(storyId)}/logs?step=${encodeURIComponent(step)}${iteration === null ? '' : `&try=${iteration}`}`,
    ),
  artifacts: (storyId: string) => coreGet<{ artifacts: Artifact[] }>(`/stories/${encodeURIComponent(storyId)}/artifacts`),
  artifact: (storyId: string, path: string) =>
    coreGet<{ path: string; text: string }>(`/stories/${encodeURIComponent(storyId)}/artifact?path=${encodeURIComponent(path)}`),
  notes: (storyId: string) => coreGet<{ epic: string; notes: AgentNote[] }>(`/stories/${encodeURIComponent(storyId)}/notes`),
  detail: (storyId: string) => coreGet<StoryDetail>(`/stories/${encodeURIComponent(storyId)}/detail`),
  run: (storyId: string) => corePost<{ ok: boolean; task_id: string }>(`/stories/${encodeURIComponent(storyId)}/run`),
  advance: (storyId: string, mrUrl: string, outcome: 'approved' | 'changes_requested' = 'approved') =>
    corePost<{ ok: boolean; task_id: string }>(`/stories/${encodeURIComponent(storyId)}/advance`, {
      mr_url: mrUrl, outcome,
    }),
  resumeImplementation: (storyId: string) =>
    corePost<{ ok: boolean; task_id: string }>(`/stories/${encodeURIComponent(storyId)}/resume-implementation`),
  resumePlanning: (storyId: string) =>
    corePost<{ ok: boolean; task_id: string }>(`/stories/${encodeURIComponent(storyId)}/resume-planning`),
  pause: (storyId: string) => corePost<{ ok: boolean }>(`/stories/${encodeURIComponent(storyId)}/pause`),
  recordChat: (storyId: string, chat: { slot_key: string; agent: string; title: string }) =>
    corePost<{ ok: boolean }>(`/stories/${encodeURIComponent(storyId)}/chats`, chat),
  addComment: (storyId: string, text: string) =>
    corePost<{ ok: boolean }>(`/stories/${encodeURIComponent(storyId)}/comments`, { text }),
  updateStory: (storyId: string, fields: UpdateStoryFields) =>
    corePost<{ ok: boolean }>(`/stories/${encodeURIComponent(storyId)}/update`, fields),
  addDependency: (storyId: string, dependsOnId: string) =>
    corePost<{ ok: boolean }>(`/stories/${encodeURIComponent(storyId)}/dependencies`, { depends_on_id: dependsOnId }),
  removeDependency: (storyId: string, dependsOnId: string) =>
    corePost<{ ok: boolean }>(
      `/stories/${encodeURIComponent(storyId)}/dependencies/${encodeURIComponent(dependsOnId)}`,
      undefined, 'DELETE',
    ),
  // A story starts from a Jira key or a description, optionally with the repository it works in.
  createStory: (text: string, repo?: string, workspace?: string) =>
    corePost<{ ok: boolean; story: string }>('/stories', { text, repo: repo || undefined, workspace: workspace || undefined }),
}
