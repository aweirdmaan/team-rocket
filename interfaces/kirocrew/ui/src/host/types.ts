export interface TaskDetail {
  index: number; title: string; description: string; status: string; error: string; result: string; attempts: number
  depends_on: number[]; requires_approval: boolean; force_approval?: boolean; task_type?: string
  created_at?: number; started_at?: number; finished_at?: number
}
