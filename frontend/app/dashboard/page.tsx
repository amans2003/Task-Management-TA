'use client';

/**
 * Dashboard - the primary workspace.
 *
 * Composes the summary stats, filter bar, and task table. Admins additionally
 * get task creation, editing, and deletion; members get a read + status-update
 * view of their own tasks (enforced by the backend, reflected in the UI).
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  ListTodo,
  Clock,
  Loader,
  CheckCircle2,
  AlertCircle,
  Inbox,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { useTasks } from '@/lib/hooks/useTasks';
import { userApi } from '@/lib/api/endpoints';
import type { Task, TaskFilters as Filters, User } from '@/lib/types';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { TaskTableSkeleton } from '@/components/ui/Skeleton';
import { StatCard } from '@/components/tasks/StatCard';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskTable } from '@/components/tasks/TaskTable';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { TaskViewModal } from '@/components/tasks/TaskViewModal';
import { DeleteTaskDialog } from '@/components/tasks/DeleteTaskDialog';
import { Pagination } from '@/components/tasks/Pagination';

/** Time-of-day greeting for the dashboard header eyebrow. */
function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();

  // --- Filters + task data -------------------------------------------------
  const [filters, setFilters] = useState<Filters>({ page: 1, limit: 20 });
  const { tasks, pagination, loading, error, upsert, remove } = useTasks(filters);

  // --- Members (admin only, for the assignee picker) ----------------------
  const [members, setMembers] = useState<User[]>([]);
  useEffect(() => {
    if (!isAdmin) return;
    userApi
      .listMembers()
      .then(({ members: m }) => setMembers(m))
      .catch(() => setMembers([]));
  }, [isAdmin]);

  // --- Modal state ---------------------------------------------------------
  const [formOpen, setFormOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };
  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };
  const openView = (task: Task) => {
    setViewingTask(task);
    setViewOpen(true);
  };

  // --- Derived summary stats (from the current result set) ----------------
  const stats = useMemo(() => {
    const counts = { pending: 0, in_progress: 0, completed: 0 };
    tasks.forEach((t) => {
      counts[t.status] += 1;
    });
    return {
      total: pagination?.total ?? tasks.length,
      pending: counts.pending,
      in_progress: counts.in_progress,
      completed: counts.completed,
      // Denominator for the meters: the tasks currently in view.
      visible: tasks.length || 1,
    };
  }, [tasks, pagination]);

  /** Share of the visible tasks a given count represents (for stat meters). */
  const pct = (count: number) => Math.round((count / stats.visible) * 100);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-slate-400">
            {greeting()}, {user?.name.split(' ')[0]}
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
            {isAdmin ? 'All tasks' : 'My tasks'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? 'Create, assign, and track work across your team.'
              : "Here's what's on your plate right now."}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreate} className="shrink-0">
            <Plus className="h-4 w-4" />
            New task
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total tasks"
          value={stats.total}
          icon={ListTodo}
          accent="bg-slate-100 text-slate-600"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={Clock}
          accent="bg-amber-50 text-amber-600"
          percent={pct(stats.pending)}
          meterColor="bg-amber-400"
        />
        <StatCard
          label="In progress"
          value={stats.in_progress}
          icon={Loader}
          accent="bg-blue-50 text-blue-600"
          percent={pct(stats.in_progress)}
          meterColor="bg-blue-500"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          accent="bg-emerald-50 text-emerald-600"
          percent={pct(stats.completed)}
          meterColor="bg-emerald-500"
        />
      </div>

      {/* Task board panel: toolbar + filters + table in one surface */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Tasks</h2>
            {pagination && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-slate-100 px-1.5 text-xs font-medium text-slate-500">
                {pagination.total}
              </span>
            )}
          </div>
          <TaskFilters filters={filters} onChange={setFilters} />
        </div>

        {/* Body: loading / error / empty / table */}
        {loading ? (
          <TaskTableSkeleton rows={6} />
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Couldn't load tasks"
            description={error}
          />
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No tasks found"
            description={
              isAdmin
                ? 'Create your first task or adjust the filters to see results.'
                : 'You have no tasks matching these filters right now.'
            }
            action={
              isAdmin ? (
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  New task
                </Button>
              ) : undefined
            }
          />
        ) : (
          <TaskTable
            tasks={tasks}
            isAdmin={isAdmin}
            onUpdated={(task) => {
              upsert(task);
              if (viewingTask?.id === task.id) setViewingTask(task);
            }}
            onEdit={openEdit}
            onDelete={setDeletingTask}
            onView={openView}
          />
        )}

        {/* Pagination footer */}
        {!loading && !error && tasks.length > 0 && pagination && (
          <div className="border-t border-slate-100 px-4 py-3">
            <Pagination
              pagination={pagination}
              onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
            />
          </div>
        )}
      </section>

      {/* Modals */}
      <TaskViewModal
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        task={viewingTask}
        onUpdated={(task) => {
          upsert(task);
          setViewingTask(task);
        }}
      />
      {isAdmin && (
        <>
          <TaskFormModal
            open={formOpen}
            onClose={() => setFormOpen(false)}
            task={editingTask}
            members={members}
            onSaved={upsert}
          />
          <DeleteTaskDialog
            task={deletingTask}
            onClose={() => setDeletingTask(null)}
            onDeleted={remove}
          />
        </>
      )}
    </div>
  );
}
