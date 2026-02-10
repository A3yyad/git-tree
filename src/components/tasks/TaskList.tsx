import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { TaskCard } from './TaskCard';
import { CreateTaskModal } from './CreateTaskModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTasks } from '@/hooks/useTasks';
import type { TaskStatus } from '@/types/database';
import { ListTodo } from 'lucide-react';

interface TaskListProps {
  branchId: string;
}

export function TaskList({ branchId }: TaskListProps) {
  const { tasks, loading, createTask, updateTaskStatus, deleteTask } = useTasks(branchId);
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');

  const filtered = tasks.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter
  );

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  const handleCreate = async (title: string, description: string) => {
    const { error } = await createTask(title, description);
    if (error) throw new Error(error);
    toast.success('Task created');
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await updateTaskStatus(taskId, status);
    if (status === 'done') toast.success('Task completed! 🎉');
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
    toast.success('Task deleted');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--gh-border-default)] border-t-[var(--gh-accent)]" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--gh-fg-default)]">Tasks</h2>
        <Button variant="primary" size="xs" onClick={() => setShowCreate(true)}>
          <Plus size={13} />
          Add task
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-3 flex items-center gap-1 flex-wrap">
        <Filter size={12} className="text-[var(--gh-fg-subtle)] mr-1" />
        {(['all', 'todo', 'in_progress', 'done'] as const).map((filter) => {
          const labels: Record<string, string> = {
            all: 'All', todo: 'To do', in_progress: 'In progress', done: 'Done',
          };
          return (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer
                ${statusFilter === filter
                  ? 'bg-[var(--gh-accent)] text-white'
                  : 'bg-[var(--gh-canvas-inset)] text-[var(--gh-fg-muted)] hover:text-[var(--gh-fg-default)]'
                }
              `}
            >
              {labels[filter]}
              <span className="ml-1 opacity-70">({counts[filter]})</span>
            </button>
          );
        })}
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<ListTodo size={28} />}
          title="No tasks"
          description={statusFilter === 'all'
            ? 'Add your first task to get started.'
            : `No tasks with status "${statusFilter.replace('_', ' ')}".`
          }
        />
      ) : (
        <motion.div layout className="space-y-2">
          <AnimatePresence>
            {filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <CreateTaskModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
