import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import type { TaskPriority, TaskStatus } from '@/lib/types';
import { priorityLabel, statusLabel } from '@/lib/utils/format';

/**
 * Soft, low-saturation status/priority pills - the palette specified in the
 * brief (amber = pending, blue = in progress, emerald = completed).
 */
const STATUS_STYLES: Record<TaskStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  in_progress: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low: 'bg-slate-50 text-slate-600 ring-slate-500/20',
  medium: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  high: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

function Pill({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        'ring-1 ring-inset',
        className
      )}
    >
      {children}
    </span>
  );
}

/** A colored dot used inside badges to reinforce status at a glance. */
function Dot({ className }: { className?: string }) {
  return <span className={cn('h-1.5 w-1.5 rounded-full', className)} aria-hidden />;
}

const STATUS_DOTS: Record<TaskStatus, string> = {
  pending: 'bg-amber-500',
  in_progress: 'bg-blue-500',
  completed: 'bg-emerald-500',
};

/** Badge for a task's lifecycle status. */
export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Pill className={STATUS_STYLES[status]}>
      <Dot className={STATUS_DOTS[status]} />
      {statusLabel(status)}
    </Pill>
  );
}

/** Badge for a task's priority. */
export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Pill className={PRIORITY_STYLES[priority]}>{priorityLabel(priority)}</Pill>;
}

/** Generic role badge (Admin / Member). */
export function RoleBadge({ role }: { role: 'admin' | 'member' }) {
  return (
    <Pill
      className={
        role === 'admin'
          ? 'bg-slate-900 text-white ring-slate-900/10'
          : 'bg-slate-100 text-slate-600 ring-slate-500/10'
      }
    >
      {role === 'admin' ? 'Team Lead' : 'Team Member'}
    </Pill>
  );
}
