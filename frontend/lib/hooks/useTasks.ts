'use client';

/**
 * Data hook that owns the task list lifecycle for the dashboard:
 * fetching on filter changes, exposing loading/error state, and local mutators
 * (`upsert`, `remove`) so the UI updates instantly after a write without a full
 * refetch.
 */
import { useCallback, useEffect, useState } from 'react';
import { taskApi } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/client';
import type { Pagination, Task, TaskFilters } from '@/lib/types';

interface UseTasksResult {
  tasks: Task[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  /** Insert or replace a task in the local list. */
  upsert: (task: Task) => void;
  /** Remove a task from the local list by id. */
  remove: (taskId: number) => void;
}

export function useTasks(filters: TaskFilters): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Serialise filters so the effect only re-runs on meaningful changes.
  const filterKey = JSON.stringify(filters);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskApi.list(filters);
      setTasks(data.items);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const upsert = useCallback((task: Task) => {
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === task.id);
      return exists ? prev.map((t) => (t.id === task.id ? task : t)) : [task, ...prev];
    });
  }, []);

  const remove = useCallback((taskId: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  return { tasks, pagination, loading, error, refetch: fetchTasks, upsert, remove };
}
