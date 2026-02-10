import { Circle, Loader2, CheckCircle2, Trash2, GripVertical, Calendar, Flag } from 'lucide-react';
import { motion } from 'framer-motion';
import { StatusChip } from '@/components/ui/StatusChip';
import { Badge } from '@/components/ui/Badge';
import type { Task, TaskStatus } from '@/types/database';
import { formatDistanceToNow } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onDelete: (taskId: string) => void;
}

const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'done'];

const priorityConfig = {
  low: { variant: 'default' as const, label: 'Low' },
  medium: { variant: 'warning' as const, label: 'Med' },
  high: { variant: 'danger' as const, label: 'High' },
};

export function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  const nextStatus = () => {
    const currentIndex = statusFlow.indexOf(task.status);
    const next = statusFlow[(currentIndex + 1) % statusFlow.length];
    onStatusChange(task.id, next);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`
        group flex items-start gap-2.5 rounded-[var(--gh-radius-md)]
        border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
        p-3 transition-all hover:shadow-[var(--gh-shadow-sm)]
        ${task.status === 'done' ? 'opacity-60' : ''}
      `}
    >
      {/* Drag handle */}
      <div className="mt-0.5 text-[var(--gh-fg-subtle)] opacity-0 group-hover:opacity-50 cursor-grab">
        <GripVertical size={13} />
      </div>

      {/* Status icon — click to cycle */}
      <button
        onClick={nextStatus}
        className="mt-0.5 shrink-0 cursor-pointer transition-transform hover:scale-110"
        title={`Move to ${statusFlow[(statusFlow.indexOf(task.status) + 1) % statusFlow.length].replace('_', ' ')}`}
      >
        {task.status === 'todo' && <Circle size={16} className="text-[var(--gh-fg-subtle)]" />}
        {task.status === 'in_progress' && <Loader2 size={16} className="text-[var(--gh-warning)] animate-spin" />}
        {task.status === 'done' && <CheckCircle2 size={16} className="text-[var(--gh-success)]" />}
      </button>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm font-medium text-[var(--gh-fg-default)] leading-snug
            ${task.status === 'done' ? 'line-through' : ''}`}>
            {task.title}
          </p>
        </div>

        {task.description && (
          <p className="mt-1 text-xs text-[var(--gh-fg-muted)] line-clamp-2">
            {task.description}
          </p>
        )}

        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <StatusChip status={task.status} size="sm" onClick={nextStatus} />
          {task.priority && (
            <Badge variant={priorityConfig[task.priority].variant}>
              <Flag size={10} className="mr-0.5" />
              {priorityConfig[task.priority].label}
            </Badge>
          )}
          {task.due_date && (
            <span className="flex items-center gap-1 text-[11px] text-[var(--gh-fg-subtle)]">
              <Calendar size={10} />
              {formatDistanceToNow(new Date(task.due_date), { addSuffix: true })}
            </span>
          )}
        </div>

        {task.assignee && (
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--gh-fg-subtle)]">
            <div className="h-4 w-4 rounded-full bg-[var(--gh-accent)] text-white
              flex items-center justify-center text-[9px] font-bold">
              {task.assignee.full_name?.[0]?.toUpperCase() || '?'}
            </div>
            <span>{task.assignee.full_name || task.assignee.email}</span>
          </div>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={() => onDelete(task.id)}
        className="shrink-0 rounded-[var(--gh-radius-sm)] p-1 text-[var(--gh-fg-subtle)]
          hover:text-[var(--gh-danger)] hover:bg-[var(--gh-danger-subtle)]
          opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
        title="Delete task"
      >
        <Trash2 size={13} />
      </button>
    </motion.div>
  );
}
