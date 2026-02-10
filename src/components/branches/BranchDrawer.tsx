import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Clock, Plus, Circle, Loader2, CheckCircle2,
  Trash2, AlertCircle,
} from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusChip } from '@/components/ui/StatusChip';
import { Input, Textarea } from '@/components/ui/Input';
import { useTasks } from '@/hooks/useTasks';
import type { Branch, TaskStatus } from '@/types/database';

interface BranchDrawerProps {
  branch: Branch | null;
  onClose: () => void;
}

export function BranchDrawer({ branch, onClose }: BranchDrawerProps) {
  if (!branch) return null;

  return (
    <Drawer
      isOpen={!!branch}
      onClose={onClose}
      title={branch.name}
      subtitle={branch.description}
    >
      <BranchDrawerContent branch={branch} />
    </Drawer>
  );
}

function BranchDrawerContent({ branch }: { branch: Branch }) {
  const { tasks, loading, createTask, updateTaskStatus, deleteTask } = useTasks(branch.id);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'done'];

  const cycleStatus = async (taskId: string, current: TaskStatus) => {
    const next = statusFlow[(statusFlow.indexOf(current) + 1) % statusFlow.length];
    await updateTaskStatus(taskId, next);
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    const { error } = await createTask(newTitle.trim(), newDesc.trim());
    if (!error) {
      toast.success('Task created');
      setNewTitle('');
      setNewDesc('');
      setShowAdd(false);
    }
    setCreating(false);
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
    toast.success('Task deleted');
  };

  const counts = {
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Branch meta */}
      <div className="px-5 py-4 border-b border-[var(--gh-border-muted)] bg-[var(--gh-canvas-subtle)]">
        <div className="flex items-center gap-2 text-[11px] text-[var(--gh-fg-subtle)]">
          <Badge variant={branch.status === 'active' ? 'success' : 'default'} dot>
            {branch.status}
          </Badge>
          <span className="flex items-center gap-1">
            <Clock size={11} />
            Updated {formatDistanceToNow(new Date(branch.updated_at), { addSuffix: true })}
          </span>
        </div>

        {/* Mini stats */}
        <div className="flex items-center gap-3 mt-3">
          {(['todo', 'in_progress', 'done'] as const).map((s) => (
            <div key={s} className="flex items-center gap-1.5 text-[11px]">
              {s === 'todo' && <Circle size={12} className="text-[var(--gh-fg-subtle)]" />}
              {s === 'in_progress' && <Loader2 size={12} className="text-[var(--gh-warning)]" />}
              {s === 'done' && <CheckCircle2 size={12} className="text-[var(--gh-success)]" />}
              <span className="text-[var(--gh-fg-muted)] font-medium">{counts[s]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto px-5 py-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-[var(--gh-fg-default)]">
            Tasks ({tasks.length})
          </h3>
          <Button variant="ghost" size="xs" onClick={() => setShowAdd(!showAdd)}>
            <Plus size={13} />
            Add
          </Button>
        </div>

        {/* Inline create form */}
        <AnimatePresence>
          {showAdd && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-3"
            >
              <div className="rounded-[var(--gh-radius-md)] border border-[var(--gh-accent)] bg-[var(--gh-canvas)] p-3 space-y-2">
                <Input
                  placeholder="Task title…"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  autoFocus
                />
                <Textarea
                  placeholder="Description (optional)"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={2}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="xs" onClick={() => setShowAdd(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="xs" loading={creating} onClick={handleCreate}>
                    Create
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={18} className="animate-spin text-[var(--gh-fg-subtle)]" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="py-8 text-center">
            <AlertCircle size={24} className="mx-auto mb-2 text-[var(--gh-fg-subtle)]" />
            <p className="text-xs text-[var(--gh-fg-muted)]">No tasks yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            <AnimatePresence>
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  className={`
                    group flex items-start gap-2.5 rounded-[var(--gh-radius-sm)]
                    border border-transparent hover:border-[var(--gh-border-default)]
                    hover:bg-[var(--gh-canvas-subtle)] px-2.5 py-2 transition-all
                    ${task.status === 'done' ? 'opacity-60' : ''}
                  `}
                >
                  {/* Status toggle */}
                  <button
                    onClick={() => cycleStatus(task.id, task.status)}
                    className="mt-0.5 shrink-0 cursor-pointer transition-transform hover:scale-110"
                    title="Cycle status"
                  >
                    {task.status === 'todo' && <Circle size={16} className="text-[var(--gh-fg-subtle)]" />}
                    {task.status === 'in_progress' && <Loader2 size={16} className="text-[var(--gh-warning)] animate-spin" />}
                    {task.status === 'done' && <CheckCircle2 size={16} className="text-[var(--gh-success)]" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium text-[var(--gh-fg-default)] leading-snug
                      ${task.status === 'done' ? 'line-through' : ''}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-[11px] text-[var(--gh-fg-muted)] line-clamp-1 mt-0.5">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <StatusChip status={task.status} size="sm" />
                      {task.priority === 'high' && (
                        <Badge variant="danger">High</Badge>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(task.id)}
                    className="shrink-0 p-1 rounded text-[var(--gh-fg-subtle)]
                      hover:text-[var(--gh-danger)] hover:bg-[var(--gh-danger-subtle)]
                      opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
