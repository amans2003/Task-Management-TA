'use client';

/**
 * Team overview (admin only).
 *
 * Lists every Team Member alongside a live snapshot of their workload —
 * total assigned, in progress, and completed — computed from the task list.
 * Non-admins are redirected back to the dashboard.
 */
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { userApi, taskApi } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/client';
import type { Task, User } from '@/lib/types';

import { Avatar } from '@/components/ui/Avatar';
import { RoleBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

interface MemberWithStats extends User {
  total: number;
  inProgress: number;
  completed: number;
}

export default function TeamPage() {
  const { isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();

  const [members, setMembers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Guard: members shouldn't reach this page.
  useEffect(() => {
    if (!authLoading && !isAdmin) router.replace('/dashboard');
  }, [authLoading, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([userApi.listMembers(), taskApi.list({ limit: 100 })])
      .then(([m, t]) => {
        setMembers(m.members);
        setTasks(t.items);
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Failed to load team')
      )
      .finally(() => setLoading(false));
  }, [isAdmin]);

  // Join members with their computed workload stats.
  const roster = useMemo<MemberWithStats[]>(() => {
    return members.map((m) => {
      const owned = tasks.filter((t) => t.assignedTo === m.id);
      return {
        ...m,
        total: owned.length,
        inProgress: owned.filter((t) => t.status === 'in_progress').length,
        completed: owned.filter((t) => t.status === 'completed').length,
      };
    });
  }, [members, tasks]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-[13px] font-medium text-slate-400">Workspace</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
          Team members
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Everyone you can assign work to, with their current workload.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-card"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="mt-5 h-12 w-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card">
          <EmptyState icon={AlertCircle} title="Couldn't load team" description={error} />
        </div>
      ) : roster.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card">
          <EmptyState
            icon={Users}
            title="No team members yet"
            description="Invite members so you can start assigning tasks."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roster.map((member) => (
            <div
              key={member.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-pop"
            >
              {/* Identity */}
              <div className="flex items-center gap-3">
                <Avatar name={member.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {member.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400">
                    <Mail className="h-3 w-3 shrink-0" />
                    {member.email}
                  </p>
                </div>
                <RoleBadge role={member.role} />
              </div>

              {/* Workload */}
              <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 rounded-lg border border-slate-100 bg-slate-50/60">
                <Stat label="Assigned" value={member.total} />
                <Stat label="Active" value={member.inProgress} accent="text-blue-600" />
                <Stat label="Done" value={member.completed} accent="text-emerald-600" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** A single cell in a member card's workload strip. */
function Stat({
  label,
  value,
  accent = 'text-slate-900',
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="px-3 py-2.5 text-center">
      <p className={`text-lg font-semibold tracking-tight ${accent}`}>{value}</p>
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
    </div>
  );
}
