'use client';

/**
 * The main task table.
 *
 * Renders as a proper table on desktop and a stacked card list on mobile. Admin
 * users get edit/delete actions and can change any task's status; members get a
 * status control only for their own tasks (the API enforces this too).
 */
import { CalendarDays, Pencil, Trash2, UserCircle2 } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { PriorityBadge } from '@/components/ui/Badge';
import { StatusSelect } from './StatusSelect';
import type { Task } from '@/lib/types';
import { formatDate } from '@/lib/utils/format';

interface TaskTableProps {
  tasks: Task[];
  isAdmin: boolean;
  onUpdated: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onView: (task: Task) => void;
}

export function TaskTable({
  tasks,
  isAdmin,
  onUpdated,
  onEdit,
  onDelete,
  onView,
}: TaskTableProps) {
  return (
    <div>
      {/* Column header (desktop only) */}
      <div className="hidden grid-cols-12 gap-4 border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 lg:grid">
        <div className="col-span-5">Task</div>
        <div className="col-span-2">Assignee</div>
        <div className="col-span-1">Priority</div>
        <div className="col-span-2">Due date</div>
        <div className="col-span-2 text-right">Status</div>
      </div>

      <ul className="divide-y divide-slate-100">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="group grid grid-cols-1 gap-3 px-5 py-4 transition-colors hover:bg-slate-50/60 lg:grid-cols-12 lg:items-center lg:gap-4 cursor-pointer"
            onClick={() => onView(task)}
          >
            {/* Title + description */}
            <div className="lg:col-span-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium tracking-tight text-slate-900">
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Row actions (admin) - inline on mobile, hover on desktop */}
                {isAdmin && (
                  <div className="flex shrink-0 items-center gap-1 lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                      aria-label={`Edit ${task.title}`}
                      className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onDelete(task); }}
                      aria-label={`Delete ${task.title}`}
                      className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Assignees */}
            <div className="flex items-center gap-2 lg:col-span-2">
              {task.assignees && task.assignees.length > 0 ? (
                <div className="flex items-center min-w-0">
                  <div className="flex -space-x-2 mr-2 shrink-0">
                    {task.assignees.slice(0, 3).map((a) => (
                      <div key={a.id} className="relative z-0 hover:z-10 rounded-full ring-2 ring-white" title={a.name}>
                        <Avatar name={a.name} size="sm" />
                      </div>
                    ))}
                  </div>
                  {task.assignees.length === 1 && (
                    <span className="truncate text-sm text-slate-600">
                      {task.assignees[0].name}
                    </span>
                  )}
                  {task.assignees.length > 1 && (
                    <span className="truncate text-sm text-slate-600">
                      {task.assignees.length} members
                    </span>
                  )}
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-400 shrink-0">
                  <UserCircle2 className="h-4 w-4" />
                  Unassigned
                </span>
              )}
            </div>

            {/* Priority */}
            <div className="lg:col-span-1">
              <PriorityBadge priority={task.priority} />
            </div>

            {/* Due date */}
            <div className="flex items-center gap-1.5 text-sm text-slate-500 lg:col-span-2">
              <CalendarDays className="h-4 w-4 text-slate-400 lg:hidden" />
              {formatDate(task.dueDate)}
            </div>

            {/* Status control */}
            <div className="lg:col-span-2 lg:text-right" onClick={(e) => e.stopPropagation()}>
              <StatusSelect task={task} onUpdated={onUpdated} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
