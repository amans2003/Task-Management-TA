'use client';

/**
 * Create / edit task modal (admin only).
 *
 * A single component handles both modes: when `task` is provided it pre-fills
 * and PUTs; otherwise it POSTs a new task. Validation runs client-side via Zod
 * before the request, and server-side field errors are surfaced back onto the
 * matching inputs.
 */
import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { taskApi } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/client';
import { taskFormSchema, collectErrors } from '@/lib/validation/taskForm';
import type { Task, User, CreateTaskInput } from '@/lib/types';

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Present = edit mode; absent = create mode. */
  task?: Task | null;
  members: User[];
  onSaved: (task: Task) => void;
}

const STATUS_OPTIONS = [
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
];

const PRIORITY_OPTIONS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
];

/** Empty defaults for create mode. */
const EMPTY = {
  title: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  dueDate: '',
  assigneeIds: [] as string[],
};

export function TaskFormModal({
  open,
  onClose,
  task,
  members,
  onSaved,
}: TaskFormModalProps) {
  const { toast } = useToast();
  const isEdit = !!task;

  const [values, setValues] = useState<typeof EMPTY>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Re-seed the form whenever the modal opens or the target task changes.
  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      task
        ? {
            title: task.title,
            description: task.description ?? '',
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate ?? '',
            assigneeIds: task.assignees ? task.assignees.map((a) => String(a.id)) : [],
          }
        : EMPTY
    );
  }, [open, task]);

  const setField = (key: keyof typeof EMPTY, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    // Clear a field's error as soon as the user edits it.
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const { [key]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = taskFormSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(collectErrors(parsed.error));
      return;
    }

    // Normalise form strings into the typed API payload.
    const payload: CreateTaskInput = {
      title: parsed.data.title,
      description: parsed.data.description || null,
      status: parsed.data.status,
      priority: parsed.data.priority,
      dueDate: parsed.data.dueDate || null,
      assigneeIds: parsed.data.assigneeIds?.map(Number) || [],
    };

    setSubmitting(true);
    try {
      const { task: saved } = isEdit
        ? await taskApi.update(task!.id, payload)
        : await taskApi.create(payload);
      toast(isEdit ? 'Task updated successfully' : 'Task created successfully', 'success');
      onSaved(saved);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details) setErrors(err.details);
        toast(err.message, 'error');
      } else {
        toast('Something went wrong', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAssignee = (id: string) => {
    setValues((prev) => {
      const current = prev.assigneeIds;
      const next = current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];
      return { ...prev, assigneeIds: next };
    });
    setErrors((prev) => {
      if (!prev.assigneeIds) return prev;
      const { assigneeIds: _removed, ...rest } = prev;
      return rest;
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'Create a new task'}
      description={
        isEdit
          ? 'Update the details, assignee, or status of this task.'
          : 'Fill in the details and assign it to a team member.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button type="submit" form="task-form" loading={submitting}>
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Title"
          placeholder="e.g. Design the onboarding flow"
          value={values.title}
          onChange={(e) => setField('title', e.target.value)}
          error={errors.title}
          autoFocus
        />

        <Textarea
          label="Description"
          placeholder="Add more context (optional)…"
          value={values.description}
          onChange={(e) => setField('description', e.target.value)}
          error={errors.description}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            value={values.status}
            onChange={(e) => setField('status', e.target.value)}
            error={errors.status}
          />
          <Select
            label="Priority"
            options={PRIORITY_OPTIONS}
            value={values.priority}
            onChange={(e) => setField('priority', e.target.value)}
            error={errors.priority}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Due date"
            type="date"
            value={values.dueDate}
            onChange={(e) => setField('dueDate', e.target.value)}
            error={errors.dueDate}
          />
          <div className="flex flex-col space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Assign to</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`flex h-10 w-full items-center justify-between rounded-lg border bg-white pl-3 pr-3 text-sm shadow-sm transition-colors hover:border-slate-300 focus:border-brand-500 ${
                  errors.assigneeIds ? 'border-red-300' : 'border-slate-200'
                }`}
              >
                <span className="truncate text-slate-700">
                  {values.assigneeIds.length === 0
                    ? 'Unassigned'
                    : `${values.assigneeIds.length} member${values.assigneeIds.length > 1 ? 's' : ''} selected`}
                </span>
                <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setIsDropdownOpen(false)} 
                  />
                  <div className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {members.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-slate-500">No members available</div>
                    ) : (
                      members.map((m) => (
                        <label
                          key={m.id}
                          className="relative flex cursor-pointer items-center py-2 pl-3 pr-9 hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            className="mr-3 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                            checked={values.assigneeIds.includes(String(m.id))}
                            onChange={() => toggleAssignee(String(m.id))}
                          />
                          <span className="block truncate text-slate-700">{m.name}</span>
                        </label>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
            {errors.assigneeIds && (
              <span className="text-xs text-red-600">{errors.assigneeIds}</span>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
