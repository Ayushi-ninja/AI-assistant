// ─── Task Types ───────────────────────────────────────────────────────────────

export type TaskStatus = 'todo' | 'in-progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  created_at: string
}

export type CreateTaskInput = {
  title: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
}

export type UpdateTaskInput = Partial<CreateTaskInput>

// ─── AI Response Types ────────────────────────────────────────────────────────

export interface ImproveTaskResponse {
  title: string
  description: string
}

export interface SuggestPriorityResponse {
  priority: TaskPriority
  reason: string
}

export interface GenerateSubtasksResponse {
  subtasks: string[]
}

// ─── UI State Types ────────────────────────────────────────────────────────────

export interface Subtask {
  id: string
  text: string
  completed: boolean
}

export type AILoadingState = {
  improve: boolean
  priority: boolean
  subtasks: boolean
}

export type FilterStatus = 'all' | TaskStatus
export type FilterPriority = 'all' | TaskPriority
