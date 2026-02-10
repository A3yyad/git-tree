import { useState } from 'react';
import { Circle, Clock, CheckCircle2, Trash2, GripVertical } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { Task, TaskStatus } from '@/types/database';

interface TaskCardProps {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onDelete: (taskId: string) => void;
}

const statusConfig: Record<TaskStatus, { icon: typeof Circle; label: string; variant: 'default' | 'warning' | 'success' }> = {
  todo: { icon: Circle, label: 'To do', variant: 'default' },
  in_progress: { icon: Clock, label: 'In progress', variant: 'warning' },
  done: { icon: CheckCircle2, label: 'Done', variant: 'success' },
};

const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'done'];

export function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  const [showActions, setShowActions] = useState(false);
  const config = statusConfig[task.status];
  const StatusIcon = config.icon;

  const nextStatus = () => {
    const currentIndex = statusFlow.indexOf(task.status);
    const next = statusFlow[(currentIndex + 1) % statusFlow.length];
    onStatusChange(task.id, next);
  };

  return (
    <div
      className={`
        group flex items-start gap-3 rounded-lg border border-[var(--color-border)]
        bg-[var(--color-bg)] p-3 transition-all hover:shadow-sm
        ${task.status === 'done' ? 'opacity-70' : ''}
      `}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="mt-0.5 text-[var(--color-text-tertiary)] opacity-0 group-hover:opacity-50 cursor-grab">
        <GripVertical size={14} />
      </div>

      <button
        onClick={nextStatus}
        className="mt-0.5 shrink-0 cursor-pointer transition-colors hover:opacity-80"
        title={`Move to ${statusFlow[(statusFlow.indexOf(task.status) + 1) % statusFlow.length].replace('_', ' ')}`}
      >
        <StatusIcon
          size={18}
          className={
            task.status === 'done'
              ? 'text-[var(--color-success)]'
              : task.status === 'in_progress'
              ? 'text-[var(--color-warning)]'
              : 'text-[var(--color-text-tertiary)]'
          }
        />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-sm font-medium text-[var(--color-text)] ${
              task.status === 'done' ? 'line-through' : ''
            }`}
          >
            {task.title}
          </p>
          <Badge variant={config.variant}>{config.label}</Badge>
        </div>

        {task.description && (
          <p className="mt-1 text-xs text-[var(--color-text-secondary)] line-clamp-2">
            {task.description}
          </p>
        )}

        {task.assignee && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--color-text-tertiary)]">
            <div className="h-4 w-4 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center text-[10px] font-medium">
              {task.assignee.full_name?.[0]?.toUpperCase() || '?'}
            </div>
            <span>{task.assignee.full_name || task.assignee.email}</span>
          </div>
        )}
      </div>

      {showActions && (
        <button
          onClick={() => onDelete(task.id)}
          className="shrink-0 rounded p-1 text-[var(--color-text-tertiary)]
            hover:text-[var(--color-danger)] hover:bg-red-50 dark:hover:bg-red-900/20
            transition-colors cursor-pointer"
          title="Delete task"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
