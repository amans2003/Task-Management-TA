/**
 * Shared domain types. Mirror the backend contracts so the API client and UI
 * components share one source of truth.
 */

export type Role = 'admin' | 'member';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
  updatedAt?: string;
}

/** A trimmed user reference embedded on a task (creator/assignee). */
export interface UserRef {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdBy: number;
  assignedTo: number | null;
  creator?: UserRef | null;
  assignee?: UserRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Successful API envelope. */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

/** Error API envelope. */
export interface ApiErrorBody {
  success: false;
  message: string;
  details?: Record<string, string>;
}

// --- Endpoint-specific payloads -------------------------------------------

export interface AuthPayload {
  user: User;
  token: string;
}

export interface TaskListData {
  items: Task[];
  pagination: Pagination;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedTo?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  assignedTo?: number | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;
