'use client';

/**
 * Inline status editor used inside a task row. Renders as a compact select that
 * both Team Members (for their own tasks) and Admins can use to advance a
 * task's lifecycle without opening the full edit modal.
 */
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { taskApi } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/client';
import { useToast } from '@/components/ui/Toast';
import type { Task, TaskStatus } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface StatusSelectProps {
  task: Task;
  onUpdated: (task: Task) => void;
}

const OPTIONS: { label: string; value: TaskStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
];

/** Border/text tint mirrors the status badge palette for consistency. */
const TINT: Record<TaskStatus, string> = {
  pending: 'text-amber-700 border-amber-200 bg-amber-50',
  in_progress: 'text-blue-700 border-blue-200 bg-blue-50',
  completed: 'text-emerald-700 border-emerald-200 bg-emerald-50',
};

export function StatusSelect({ task, onUpdated }: StatusSelectProps) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleChange = async (status: TaskStatus) => {
    setSaving(true);
    try {
      const { task: updated } = await taskApi.updateStatus(task.id, status);
      onUpdated(updated);
      toast('Task status updated', 'success');
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Failed to update status';
      toast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <select
        value={task.status}
        disabled={saving}
        onChange={(e) => handleChange(e.target.value as TaskStatus)}
        aria-label={`Update status for ${task.title}`}
        className={cn(
          'h-8 cursor-pointer appearance-none rounded-full border px-3 pr-7 text-xs font-medium',
          'transition-colors focus:border-brand-500 disabled:opacity-60',
          TINT[task.status]
        )}
      >
        {OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-white text-slate-700">
            {opt.label}
          </option>
        ))}
      </select>
      {saving && (
        <Loader2 className="pointer-events-none absolute right-2 h-3.5 w-3.5 animate-spin text-slate-400" />
      )}
    </div>
  );
}
