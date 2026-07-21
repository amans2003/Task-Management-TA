import type { TaskPriority, TaskStatus } from '@/lib/types';

/**
 * Presentation helpers - map enum values to human-readable labels and format
 * dates. Kept pure and framework-free for easy reuse and testing.
 */

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

/** Human label for a task status. */
export const statusLabel = (status: TaskStatus): string => STATUS_LABELS[status];

/** Human label for a task priority. */
export const priorityLabel = (priority: TaskPriority): string =>
  PRIORITY_LABELS[priority];

/**
 * Format an ISO date (or date-only string) as e.g. "Aug 1, 2026".
 * Returns an em dash for missing dates.
 */
export const formatDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/** Build up-to-two-letter initials from a name for the Avatar. */
export const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
