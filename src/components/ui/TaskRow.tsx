import { motion } from 'framer-motion';
import { Circle, CheckCircle2, Trash2, Calendar, Flag, GitBranch } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Task, TaskStatus } from '@/types/database';

/* ——— Status configuration ——— */
const statusConfig: Record<TaskStatus, { icon: typeof Circle; label: string; bgClass: string; textClass: string }> = {
  todo: {
    icon: Circle,
    label: 'Todo',
    bgClass: 'bg-[var(--gh-canvas-inset)]',
    textClass: 'text-[var(--gh-fg-muted)]',
  },
  in_progress: {
    icon: Circle, // Using filled circle, NOT spinner
    label: 'In Progress',
    bgClass: 'bg-amber-500/10',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  done: {
    icon: CheckCircle2,
    label: 'Done',
    bgClass: 'bg-emerald-500/10',
    textClass: 'text-emerald-600 dark:text-emerald-500',
  },
};

const priorityConfig: Record<'low' | 'medium' | 'high', { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-[var(--gh-canvas-inset)] text-[var(--gh-fg-muted)]' },
  medium: { label: 'Medium', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  high: { label: 'High', className: 'bg-red-500/10 text-red-600 dark:text-red-400' },
};

/* ——— Compact StatusPill (GitHub-style) ——— */
interface StatusPillProps {
  status: TaskStatus;
  onClick?: (e: React.MouseEvent) => void;
}

export function StatusPill({ status, onClick }: StatusPillProps) {
  const config = statusConfig[status];

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      disabled={!onClick}
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
        text-[11px] font-medium transition-all
        ${config.bgClass} ${config.textClass}
        ${onClick ? 'cursor-pointer hover:brightness-95 active:scale-[0.97]' : 'cursor-default'}
      `}
    >
      {status === 'in_progress' ? (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
        </span>
      ) : (
        <config.icon size={12} />
      )}
      {config.label}
    </button>
  );
}

/* ——— Priority Pill ——— */
interface PriorityPillProps {
  priority: 'low' | 'medium' | 'high';
}

export function PriorityPill({ priority }: PriorityPillProps) {
  const config = priorityConfig[priority];
  
  return (
    <span className={`
      inline-flex items-center gap-1 px-2 py-0.5 rounded-full
      text-[10px] font-medium ${config.className}
    `}>
      <Flag size={10} />
      {config.label}
    </span>
  );
}

/* ——— Main TaskRow Component ——— */
interface TaskRowProps {
  task: Task;
  branchName?: string;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  onDelete?: (taskId: string) => void;
  onClick?: (task: Task) => void;
  showBranch?: boolean;
  isSelected?: boolean;
}

const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'done'];

export function TaskRow({ task, branchName, onStatusChange, onDelete, onClick, showBranch = false, isSelected = false }: TaskRowProps) {
  const config = statusConfig[task.status];

  const cycleStatus = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onStatusChange) return;
    const next = statusFlow[(statusFlow.indexOf(task.status) + 1) % statusFlow.length];
    onStatusChange(task.id, next);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(task.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onClick={() => onClick?.(task)}
      className={`
        group relative flex items-start gap-3
        rounded-xl border
        ${isSelected 
          ? 'border-[var(--gh-accent)] bg-[var(--gh-accent-subtle)] shadow-sm' 
          : 'border-[var(--gh-border-muted)] bg-[var(--gh-canvas)] hover:border-[var(--gh-border-default)]'
        }
        hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:hover:shadow-[0_2px_8px_rgba(0,0,0,0.2)]
        px-4 py-3.5 transition-all
        ${onClick ? 'cursor-pointer' : 'cursor-default'}
        ${task.status === 'done' ? 'opacity-60' : ''}
      `}
    >
      {/* Status toggle button */}
      <button
        onClick={cycleStatus}
        disabled={!onStatusChange}
        className={`
          mt-0.5 shrink-0 transition-transform hover:scale-110
          ${onStatusChange ? 'cursor-pointer' : 'cursor-default'}
          ${config.textClass}
        `}
        title={onStatusChange ? 'Click to change status' : undefined}
      >
        {task.status === 'todo' && <Circle size={20} className="text-[var(--gh-fg-subtle)]" />}
        {task.status === 'in_progress' && (
          <span className="relative flex h-5 w-5 items-center justify-center">
            <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-amber-400 opacity-50" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
          </span>
        )}
        {task.status === 'done' && <CheckCircle2 size={20} className="text-emerald-500" />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title */}
        <p className={`
          text-sm font-medium text-[var(--gh-fg-default)] leading-snug
          ${task.status === 'done' ? 'line-through text-[var(--gh-fg-muted)]' : ''}
        `}>
          {task.title}
        </p>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-[var(--gh-fg-muted)] line-clamp-1 mt-1 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-2 mt-2.5 flex-wrap">
          <StatusPill status={task.status} onClick={onStatusChange ? (e) => cycleStatus(e) : undefined} />
          
          {task.priority && task.priority !== 'low' && (
            <PriorityPill priority={task.priority} />
          )}

          {showBranch && branchName && (
            <span className="inline-flex items-center gap-1 text-[10px] text-[var(--gh-fg-subtle)]">
              <GitBranch size={10} />
              {branchName}
            </span>
          )}

          {task.due_date && (
            <span className="inline-flex items-center gap-1 text-[10px] text-[var(--gh-fg-subtle)]">
              <Calendar size={10} />
              {formatDistanceToNow(new Date(task.due_date), { addSuffix: true })}
            </span>
          )}
        </div>
      </div>

      {/* Delete button */}
      {onDelete && (
        <button
          onClick={handleDelete}
          className="
            shrink-0 p-2 rounded-lg text-[var(--gh-fg-subtle)]
            hover:text-[var(--gh-danger)] hover:bg-[var(--gh-danger-subtle)]
            opacity-0 group-hover:opacity-100 transition-all cursor-pointer
          "
        >
          <Trash2 size={14} />
        </button>
      )}
    </motion.div>
  );
}

/* ——— Skeleton Row (shimmer effect) ——— */
export function TaskRowSkeleton() {
  return (
    <div className="
      flex items-start gap-3 rounded-xl
      border border-[var(--gh-border-muted)] bg-[var(--gh-canvas)]
      px-4 py-3.5 animate-pulse
    ">
      {/* Circle skeleton */}
      <div className="h-5 w-5 rounded-full bg-[var(--gh-canvas-inset)] shrink-0 mt-0.5" />
      
      {/* Content skeleton */}
      <div className="flex-1 space-y-2.5">
        {/* Title */}
        <div className="h-4 w-3/4 rounded-md bg-[var(--gh-canvas-inset)]" />
        {/* Description */}
        <div className="h-3 w-1/2 rounded-md bg-[var(--gh-canvas-inset)]" />
        {/* Pills */}
        <div className="flex items-center gap-2">
          <div className="h-5 w-16 rounded-full bg-[var(--gh-canvas-inset)]" />
          <div className="h-4 w-12 rounded-full bg-[var(--gh-canvas-inset)]" />
        </div>
      </div>
    </div>
  );
}

export function TaskRowSkeletonList({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <TaskRowSkeleton key={i} />
      ))}
    </div>
  );
}
