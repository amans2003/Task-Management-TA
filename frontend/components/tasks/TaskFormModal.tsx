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
  assignedTo: '',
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
            assignedTo: task.assignedTo ? String(task.assignedTo) : '',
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
      assignedTo: parsed.data.assignedTo ? Number(parsed.data.assignedTo) : null,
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

  const assigneeOptions = [
    { label: 'Unassigned', value: '' },
    ...members.map((m) => ({ label: m.name, value: String(m.id) })),
  ];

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
          <Select
            label="Assign to"
            options={assigneeOptions}
            value={values.assignedTo}
            onChange={(e) => setField('assignedTo', e.target.value)}
            error={errors.assignedTo}
          />
        </div>
      </form>
    </Modal>
  );
}
