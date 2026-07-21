/**
 * Feature-oriented API functions.
 *
 * These are the only functions components should call. Each returns a typed,
 * unwrapped payload and lets `ApiError` propagate for the caller to handle.
 */
import { apiRequest } from './client';
import type {
  AuthPayload,
  CreateTaskInput,
  Task,
  TaskFilters,
  TaskListData,
  UpdateTaskInput,
  User,
  TaskStatus,
} from '@/lib/types';

/** Serialise filters into a query string, omitting empty values. */
function toQuery(filters: TaskFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/** Authentication endpoints. */
export const authApi = {
  /** POST /auth/login */
  login: (email: string, password: string) =>
    apiRequest<AuthPayload>('/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    }),

  /** POST /auth/signup */
  signup: (name: string, email: string, password: string) =>
    apiRequest<AuthPayload>('/auth/signup', {
      method: 'POST',
      auth: false,
      body: { name, email, password },
    }),

  /** GET /auth/me */
  me: () => apiRequest<{ user: User }>('/auth/me'),
};

/** User endpoints (admin only). */
export const userApi = {
  /** GET /users/members - Team Members for the assignee picker. */
  listMembers: () => apiRequest<{ members: User[] }>('/users/members'),
};

/** Task endpoints. */
export const taskApi = {
  /** GET /tasks */
  list: (filters: TaskFilters = {}) =>
    apiRequest<TaskListData>(`/tasks${toQuery(filters)}`),

  /** GET /tasks/:id */
  getById: (id: number) => apiRequest<{ task: Task }>(`/tasks/${id}`),

  /** POST /tasks */
  create: (input: CreateTaskInput) =>
    apiRequest<{ task: Task }>('/tasks', { method: 'POST', body: input }),

  /** PUT /tasks/:id */
  update: (id: number, input: UpdateTaskInput) =>
    apiRequest<{ task: Task }>(`/tasks/${id}`, { method: 'PUT', body: input }),

  /** PATCH /tasks/:id/status */
  updateStatus: (id: number, status: TaskStatus) =>
    apiRequest<{ task: Task }>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),

  /** DELETE /tasks/:id */
  remove: (id: number) =>
    apiRequest<null>(`/tasks/${id}`, { method: 'DELETE' }),
};
