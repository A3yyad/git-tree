import { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, ListTodo } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { CreateTaskModal } from './CreateTaskModal';
import { TaskDetailsDrawer } from './TaskDetailsDrawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { SegmentedFilter } from '@/components/ui/FilterBar';
import { TaskRow, TaskRowSkeletonList } from '@/components/ui/TaskRow';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskStatus } from '@/types/database';

interface TaskListProps {
  branchId: string;
  branchName?: string;
}

// Status flow for cycling is handled inside TaskRow

export function TaskList({ branchId, branchName }: TaskListProps) {
  const { tasks, loading, createTask, updateTaskStatus, deleteTask } = useTasks(branchId);
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filtered = tasks.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter
  );

  const counts = useMemo(() => ({
    all: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  }), [tasks]);

  const filterOptions = [
    { value: 'all' as const, label: 'All', count: counts.all },
    { value: 'todo' as const, label: 'Todo', count: counts.todo },
    { value: 'in_progress' as const, label: 'In Progress', count: counts.in_progress },
    { value: 'done' as const, label: 'Done', count: counts.done },
  ];

  const handleCreate = async (title: string, description: string) => {
    const { error } = await createTask(title, description);
    if (error) throw new Error(error);
    toast.success('Task created');
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await updateTaskStatus(taskId, status);
    // Update selected task if it's the one being changed
    if (selectedTask?.id === taskId) {
      setSelectedTask({ ...selectedTask, status });
    }
    if (status === 'done') toast.success('Task completed! 🎉');
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
    if (selectedTask?.id === taskId) {
      setSelectedTask(null);
    }
    toast.success('Task deleted');
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  if (loading) {
    return <TaskRowSkeletonList count={3} />;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--gh-fg-default)]">Tasks</h2>
        <Button variant="primary" size="xs" onClick={() => setShowCreate(true)}>
          <Plus size={13} />
          Add task
        </Button>
      </div>

      {/* Filters */}
      <SegmentedFilter
        options={filterOptions}
        value={statusFilter}
        onChange={setStatusFilter}
      />

      {/* Task list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<ListTodo size={28} />}
          title="No tasks"
          description={statusFilter === 'all'
            ? 'Add your first task to get started.'
            : `No ${statusFilter.replace('_', ' ')} tasks.`
          }
        />
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                isSelected={selectedTask?.id === task.id}
                onClick={handleTaskClick}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Task Details Drawer */}
      <TaskDetailsDrawer
        task={selectedTask}
        branchName={branchName}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />

      <CreateTaskModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
