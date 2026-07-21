'use client';

/**
 * Confirmation dialog for deleting a task (admin only). Isolated from the table
 * so the destructive action always requires an explicit confirm step.
 */
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { taskApi } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/client';
import type { Task } from '@/lib/types';

interface DeleteTaskDialogProps {
  task: Task | null;
  onClose: () => void;
  onDeleted: (taskId: number) => void;
}

export function DeleteTaskDialog({ task, onClose, onDeleted }: DeleteTaskDialogProps) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!task) return;
    setDeleting(true);
    try {
      await taskApi.remove(task.id);
      toast('Task deleted', 'success');
      onDeleted(task.id);
      onClose();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete task';
      toast(message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={!!task}
      onClose={onClose}
      title="Delete task"
      description="This action cannot be undone."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleDelete}
            loading={deleting}
            className="bg-red-600 hover:bg-red-700 active:bg-red-800"
          >
            Delete task
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-600">
        Are you sure you want to delete{' '}
        <span className="font-medium text-slate-900">
          &ldquo;{task?.title}&rdquo;
        </span>
        ? It will be permanently removed for everyone.
      </p>
    </Modal>
  );
}
