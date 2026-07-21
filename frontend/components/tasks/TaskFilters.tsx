'use client';

/**
 * Filter bar for the task list. Controlled by the parent (dashboard) via the
 * `filters` prop + `onChange` callback so the parent owns fetch state. Includes
 * a debounced search box and status/priority selects.
 */
import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import type { TaskFilters as Filters, TaskPriority, TaskStatus } from '@/lib/types';

interface TaskFiltersProps {
  filters: Filters;
  onChange: (next: Filters) => void;
}

const STATUS_OPTIONS = [
  { label: 'All statuses', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
];

const PRIORITY_OPTIONS = [
  { label: 'All priorities', value: '' },
  { label: 'High', value: 'high' },
  { label: 'Medium', value: 'medium' },
  { label: 'Low', value: 'low' },
];

export function TaskFilters({ filters, onChange }: TaskFiltersProps) {
  const [search, setSearch] = useState(filters.search ?? '');

  // Debounce the search input so we don't refetch on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      if ((filters.search ?? '') !== search) {
        onChange({ ...filters, search: search || undefined, page: 1 });
      }
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const hasActiveFilters =
    !!filters.status || !!filters.priority || !!filters.search;

  return (
    <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
      {/* Search */}
      <div className="relative w-full sm:w-60">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks…"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors hover:border-slate-300 focus:border-brand-500"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        {/* Status filter */}
        <div className="w-full sm:w-40">
          <Select
            aria-label="Filter by status"
            options={STATUS_OPTIONS}
            value={filters.status ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                status: (e.target.value || undefined) as TaskStatus | undefined,
                page: 1,
              })
            }
          />
        </div>

        {/* Priority filter */}
        <div className="w-full sm:w-40">
          <Select
            aria-label="Filter by priority"
            options={PRIORITY_OPTIONS}
            value={filters.priority ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                priority: (e.target.value || undefined) as TaskPriority | undefined,
                page: 1,
              })
            }
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              onChange({ page: 1, limit: filters.limit });
            }}
            className="h-10 shrink-0 rounded-lg px-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
