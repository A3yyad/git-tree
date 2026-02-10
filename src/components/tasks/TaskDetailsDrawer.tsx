import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  X, Calendar, Clock, Flag, GitBranch, User, Tag,
  CheckCircle2, Circle, MessageSquare, Send, MoreHorizontal,
  Trash2, Archive, Pencil,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import type { Task, TaskStatus } from '@/types/database';

/* ——— Status & Priority Config ——— */
const statusConfig: Record<TaskStatus, { label: string; color: string; bgColor: string }> = {
  todo: { label: 'Todo', color: 'text-[var(--gh-fg-muted)]', bgColor: 'bg-[var(--gh-canvas-inset)]' },
  in_progress: { label: 'In Progress', color: 'text-amber-600 dark:text-amber-400', bgColor: 'bg-amber-500/10' },
  done: { label: 'Done', color: 'text-emerald-600 dark:text-emerald-500', bgColor: 'bg-emerald-500/10' },
};

const priorityConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  low: { label: 'Low', color: 'text-[var(--gh-fg-muted)]', bgColor: 'bg-[var(--gh-canvas-inset)]' },
  medium: { label: 'Medium', color: 'text-amber-600 dark:text-amber-400', bgColor: 'bg-amber-500/10' },
  high: { label: 'High', color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-500/10' },
};

/* ——— Status Pill ——— */
function StatusPill({ status, onClick }: { status: TaskStatus; onClick?: () => void }) {
  const config = statusConfig[status];
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium
        ${config.bgColor} ${config.color}
        ${onClick ? 'cursor-pointer hover:brightness-95 transition-all' : 'cursor-default'}
      `}
    >
      {status === 'done' ? <CheckCircle2 size={14} /> : <Circle size={14} />}
      {config.label}
    </button>
  );
}

/* ——— Priority Pill ——— */
function PriorityPill({ priority }: { priority: string }) {
  const config = priorityConfig[priority] || priorityConfig.low;
  return (
    <span className={`
      inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium
      ${config.bgColor} ${config.color}
    `}>
      <Flag size={14} />
      {config.label}
    </span>
  );
}

/* ——— Property Row ——— */
interface PropertyRowProps {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}

function PropertyRow({ icon, label, children }: PropertyRowProps) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className="flex items-center gap-2 w-32 shrink-0 text-[var(--gh-fg-muted)]">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}

/* ——— Comment Item ——— */
interface Comment {
  id: string;
  text: string;
  author: string;
  timestamp: string;
}

function CommentItem({ comment }: { comment: Comment }) {
  return (
    <div className="flex gap-3 py-3">
      <div className="shrink-0 w-8 h-8 rounded-full bg-[var(--gh-accent)] flex items-center justify-center text-white text-xs font-semibold">
        {comment.author[0]?.toUpperCase() || '?'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-[var(--gh-fg-default)]">{comment.author}</span>
          <span className="text-xs text-[var(--gh-fg-subtle)]">
            {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
          </span>
        </div>
        <p className="text-sm text-[var(--gh-fg-muted)] leading-relaxed">{comment.text}</p>
      </div>
    </div>
  );
}

/* ——— Skeleton Loaders ——— */
function PropertySkeleton() {
  return (
    <div className="flex items-center gap-3 py-2.5 animate-pulse">
      <div className="w-32 h-4 rounded bg-[var(--gh-canvas-inset)]" />
      <div className="flex-1 h-5 rounded bg-[var(--gh-canvas-inset)]" />
    </div>
  );
}

function TaskDetailsSkeleton() {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      {/* Title skeleton */}
      <div className="h-8 w-3/4 rounded-lg bg-[var(--gh-canvas-inset)]" />
      
      {/* Properties skeleton */}
      <div className="space-y-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <PropertySkeleton key={i} />
        ))}
      </div>
      
      {/* Description skeleton */}
      <div className="space-y-2">
        <div className="h-4 w-24 rounded bg-[var(--gh-canvas-inset)]" />
        <div className="h-20 w-full rounded-lg bg-[var(--gh-canvas-inset)]" />
      </div>
    </div>
  );
}

/* ——— Main TaskDetailsDrawer ——— */
interface TaskDetailsDrawerProps {
  task: Task | null;
  branchName?: string;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  onDelete?: (taskId: string) => void;
  loading?: boolean;
}

const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'done'];

export function TaskDetailsDrawer({
  task,
  branchName,
  isOpen,
  onClose,
  onStatusChange,
  onDelete,
  loading = false,
}: TaskDetailsDrawerProps) {
  const [showActions, setShowActions] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);

  // Demo comments
  useEffect(() => {
    if (task) {
      setComments([
        { id: '1', text: 'Started working on this task', author: 'Developer', timestamp: task.created_at },
      ]);
    }
  }, [task?.id]);

  const cycleStatus = () => {
    if (!task || !onStatusChange) return;
    const next = statusFlow[(statusFlow.indexOf(task.status) + 1) % statusFlow.length];
    onStatusChange(task.id, next);
    if (next === 'done') toast.success('Task completed! 🎉');
  };

  const handleDelete = () => {
    if (!task || !onDelete) return;
    onDelete(task.id);
    onClose();
    toast.success('Task deleted');
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    setComments([
      ...comments,
      { id: Date.now().toString(), text: newComment, author: 'You', timestamp: new Date().toISOString() },
    ]);
    setNewComment('');
    toast.success('Comment added');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="
              fixed right-0 top-0 bottom-0 z-50
              w-full max-w-[520px] bg-[var(--gh-canvas-overlay)]
              border-l border-[var(--gh-border-default)]
              flex flex-col overflow-hidden
              shadow-2xl
            "
          >
            {loading || !task ? (
              <TaskDetailsSkeleton />
            ) : (
              <>
                {/* Header */}
                <div className="shrink-0 px-6 py-4 border-b border-[var(--gh-border-muted)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h2 className={`
                        text-xl font-semibold text-[var(--gh-fg-default)] leading-tight
                        ${task.status === 'done' ? 'line-through opacity-60' : ''}
                      `}>
                        {task.title}
                      </h2>
                    </div>
                    
                    <div className="flex items-center gap-1 shrink-0">
                      {/* Actions menu */}
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setShowActions(!showActions)}
                          className="h-8 w-8 p-0"
                        >
                          <MoreHorizontal size={16} />
                        </Button>
                        
                        <AnimatePresence>
                          {showActions && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -4 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -4 }}
                              className="
                                absolute right-0 top-10 z-20 min-w-[160px]
                                rounded-xl border border-[var(--gh-border-default)]
                                bg-[var(--gh-overlay)] shadow-lg py-1
                              "
                            >
                              <button
                                onClick={() => { setShowActions(false); toast('Edit coming soon'); }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--gh-fg-default)]
                                  hover:bg-[var(--gh-canvas-subtle)] cursor-pointer"
                              >
                                <Pencil size={14} className="text-[var(--gh-fg-muted)]" />
                                Edit task
                              </button>
                              <button
                                onClick={() => { setShowActions(false); toast('Archive coming soon'); }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--gh-fg-default)]
                                  hover:bg-[var(--gh-canvas-subtle)] cursor-pointer"
                              >
                                <Archive size={14} className="text-[var(--gh-fg-muted)]" />
                                Archive
                              </button>
                              <div className="my-1 h-px bg-[var(--gh-border-muted)]" />
                              <button
                                onClick={() => { setShowActions(false); handleDelete(); }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--gh-danger)]
                                  hover:bg-[var(--gh-danger-subtle)] cursor-pointer"
                              >
                                <Trash2 size={14} />
                                Delete task
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <Button variant="ghost" size="xs" onClick={onClose} className="h-8 w-8 p-0">
                        <X size={16} />
                      </Button>
                    </div>
                  </div>

                  {/* Status row */}
                  <div className="mt-3">
                    <StatusPill status={task.status} onClick={onStatusChange ? cycleStatus : undefined} />
                  </div>
                </div>

                {/* Body - Scrollable */}
                <div className="flex-1 overflow-y-auto">
                  {/* Properties Section */}
                  <div className="px-6 py-4 border-b border-[var(--gh-border-muted)]">
                    <h3 className="text-xs font-semibold text-[var(--gh-fg-subtle)] uppercase tracking-wider mb-3">
                      Properties
                    </h3>
                    
                    <div className="space-y-0.5">
                      {/* Priority */}
                      <PropertyRow icon={<Flag size={14} />} label="Priority">
                        <PriorityPill priority={task.priority} />
                      </PropertyRow>

                      {/* Due Date */}
                      <PropertyRow icon={<Calendar size={14} />} label="Due Date">
                        {task.due_date ? (
                          <span className="text-sm text-[var(--gh-fg-default)]">
                            {format(new Date(task.due_date), 'MMM d, yyyy')}
                          </span>
                        ) : (
                          <span className="text-sm text-[var(--gh-fg-subtle)]">Not set</span>
                        )}
                      </PropertyRow>

                      {/* Branch */}
                      {branchName && (
                        <PropertyRow icon={<GitBranch size={14} />} label="Branch">
                          <span className="text-sm text-[var(--gh-fg-default)]">{branchName}</span>
                        </PropertyRow>
                      )}

                      {/* Assignee */}
                      <PropertyRow icon={<User size={14} />} label="Assignee">
                        {task.assignee ? (
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[var(--gh-accent)] flex items-center justify-center text-white text-xs font-semibold">
                              {task.assignee.full_name?.[0]?.toUpperCase() || '?'}
                            </div>
                            <span className="text-sm text-[var(--gh-fg-default)]">
                              {task.assignee.full_name || task.assignee.email}
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-[var(--gh-fg-subtle)]">Unassigned</span>
                        )}
                      </PropertyRow>

                      {/* Created */}
                      <PropertyRow icon={<Clock size={14} />} label="Created">
                        <span className="text-sm text-[var(--gh-fg-default)]">
                          {formatDistanceToNow(new Date(task.created_at), { addSuffix: true })}
                        </span>
                      </PropertyRow>

                      {/* Labels */}
                      <PropertyRow icon={<Tag size={14} />} label="Labels">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400">
                            task
                          </span>
                          <button className="px-2 py-0.5 rounded-full text-xs text-[var(--gh-fg-subtle)] border border-dashed border-[var(--gh-border-default)] hover:border-[var(--gh-fg-subtle)] cursor-pointer">
                            + Add
                          </button>
                        </div>
                      </PropertyRow>
                    </div>
                  </div>

                  {/* Description Section */}
                  <div className="px-6 py-4 border-b border-[var(--gh-border-muted)]">
                    <h3 className="text-xs font-semibold text-[var(--gh-fg-subtle)] uppercase tracking-wider mb-3">
                      Description
                    </h3>
                    {task.description ? (
                      <p className="text-sm text-[var(--gh-fg-default)] leading-relaxed whitespace-pre-wrap">
                        {task.description}
                      </p>
                    ) : (
                      <p className="text-sm text-[var(--gh-fg-subtle)] italic">
                        No description provided. Click to add one.
                      </p>
                    )}
                  </div>

                  {/* Comments Section */}
                  <div className="px-6 py-4">
                    <h3 className="text-xs font-semibold text-[var(--gh-fg-subtle)] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <MessageSquare size={12} />
                      Comments ({comments.length})
                    </h3>
                    
                    {/* Comment list */}
                    <div className="space-y-0 divide-y divide-[var(--gh-border-muted)]">
                      {comments.map((comment) => (
                        <CommentItem key={comment.id} comment={comment} />
                      ))}
                    </div>

                    {/* Add comment */}
                    <div className="mt-4 flex gap-3">
                      <div className="shrink-0 w-8 h-8 rounded-full bg-[var(--gh-canvas-subtle)] flex items-center justify-center text-[var(--gh-fg-subtle)] text-xs font-semibold">
                        Y
                      </div>
                      <div className="flex-1 flex gap-2">
                        <Textarea
                          placeholder="Add a comment..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          rows={2}
                          className="flex-1"
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={handleAddComment}
                          disabled={!newComment.trim()}
                          className="self-end"
                        >
                          <Send size={14} />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
