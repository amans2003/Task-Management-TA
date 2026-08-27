'use client';

import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StatusSelect } from './StatusSelect';
import { PriorityBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { formatDate } from '@/lib/utils/format';
import type { Task } from '@/lib/types';
import { UserCircle2 } from 'lucide-react';

interface TaskViewModalProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  onUpdated: (task: Task) => void;
}

export function TaskViewModal({ open, onClose, task, onUpdated }: TaskViewModalProps) {
  if (!task) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task.title}
      description={`Created by ${task.creator?.name || 'Unknown'} on ${formatDate(task.createdAt)}`}
      footer={
        <div className="flex w-full justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-1">Description</h4>
          <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-wrap">
            {task.description || <span className="text-slate-400 italic">No description provided.</span>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-lg border border-slate-100 p-4">
          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Status</h4>
            <StatusSelect task={task} onUpdated={(updatedTask) => {
              onUpdated(updatedTask);
              // We don't automatically close the modal, allowing them to read.
            }} />
          </div>
          
          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Priority</h4>
            <PriorityBadge priority={task.priority} />
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-2">Due Date</h4>
            <span className="text-sm font-medium text-slate-900">
              {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
            </span>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-2">Assignees</h4>
            <div className="flex flex-wrap gap-2">
              {task.assignees && task.assignees.length > 0 ? (
                task.assignees.map((a) => (
                  <div key={a.id} className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 pr-3">
                    <Avatar name={a.name} size="sm" />
                    <span className="text-xs font-medium text-slate-700">{a.name}</span>
                  </div>
                ))
              ) : (
                <span className="inline-flex items-center gap-1 text-sm text-slate-400">
                  <UserCircle2 className="h-4 w-4" /> Unassigned
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
