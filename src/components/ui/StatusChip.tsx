import type { TaskStatus } from '@/types/database';
import { Circle, Loader2, CheckCircle2 } from 'lucide-react';

const config: Record<TaskStatus, { icon: typeof Circle; label: string; className: string }> = {
  todo: {
    icon: Circle,
    label: 'Todo',
    className: 'text-[var(--gh-fg-subtle)] bg-[var(--gh-canvas-inset)]',
  },
  in_progress: {
    icon: Loader2,
    label: 'In Progress',
    className: 'text-[var(--gh-warning)] bg-[var(--gh-warning-subtle)]',
  },
  done: {
    icon: CheckCircle2,
    label: 'Done',
    className: 'text-[var(--gh-success)] bg-[var(--gh-success-subtle)]',
  },
};

interface StatusChipProps {
  status: TaskStatus;
  size?: 'sm' | 'md';
  onClick?: () => void;
}

export function StatusChip({ status, size = 'sm', onClick }: StatusChipProps) {
  const { icon: Icon, label, className } = config[status];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`
        inline-flex items-center gap-1 rounded-full font-medium
        border border-transparent transition-all
        ${onClick ? 'cursor-pointer hover:brightness-95 active:scale-95' : 'cursor-default'}
        ${className}
        ${size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}
      `}
    >
      <Icon size={size === 'sm' ? 12 : 14} className={status === 'in_progress' ? 'animate-spin' : ''} />
      {label}
    </button>
  );
}
