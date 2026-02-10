import { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ListTodo } from 'lucide-react';
import toast from 'react-hot-toast';
import { FilterBar } from '@/components/ui/FilterBar';
import { TaskRow, TaskRowSkeletonList } from '@/components/ui/TaskRow';
import { TaskDetailsDrawer } from '@/components/tasks/TaskDetailsDrawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { useBranches } from '@/hooks/useBranches';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskStatus } from '@/types/database';

/* ——— Collect tasks across branches ——— */
function useAllTasks(branchIds: string[]) {
  const r0 = useTasks(branchIds[0] || '');
  const r1 = useTasks(branchIds[1] || '');
  const r2 = useTasks(branchIds[2] || '');
  const r3 = useTasks(branchIds[3] || '');
  const results = [r0, r1, r2, r3];

  const allTasks: Task[] = [];
  let loading = false;
  results.forEach((r, i) => {
    if (branchIds[i]) {
      allTasks.push(...r.tasks);
      if (r.loading) loading = true;
    }
  });

  const updateStatus = async (taskId: string, status: TaskStatus) => {
    for (const r of results) {
      const found = r.tasks.find((t) => t.id === taskId);
      if (found) { await r.updateTaskStatus(taskId, status); return; }
    }
  };

  const remove = async (taskId: string) => {
    for (const r of results) {
      const found = r.tasks.find((t) => t.id === taskId);
      if (found) { await r.deleteTask(taskId); return; }
    }
  };

  return { allTasks, loading, updateStatus, remove };
}

/* ——— Filter & Sort Types ——— */
type StatusFilterType = 'all' | TaskStatus;
type SortType = 'updated' | 'priority' | 'status';

// Status flow for cycling is handled inside TaskRow

export function TasksPage() {
  const { branches, loading: bLoading } = useBranches();
  const branchIds = branches.map((b) => b.id);
  const { allTasks, loading: tLoading, updateStatus, remove } = useAllTasks(branchIds);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('updated');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Build branch name map
  const branchMap = useMemo(() => {
    const m: Record<string, string> = {};
    branches.forEach((b) => { m[b.id] = b.name; });
    return m;
  }, [branches]);

  // Count tasks by status
  const counts = useMemo(() => ({
    all: allTasks.length,
    todo: allTasks.filter((t) => t.status === 'todo').length,
    in_progress: allTasks.filter((t) => t.status === 'in_progress').length,
    done: allTasks.filter((t) => t.status === 'done').length,
  }), [allTasks]);

  // Filter and sort
  const filtered = useMemo(() => {
    let list = allTasks
      .filter((t) => statusFilter === 'all' || t.status === statusFilter)
      .filter((t) =>
        search === '' ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase())
      );

    if (sortBy === 'updated') {
      list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
    } else if (sortBy === 'priority') {
      const pOrder = { high: 0, medium: 1, low: 2 };
      list.sort((a, b) => pOrder[a.priority] - pOrder[b.priority]);
    } else if (sortBy === 'status') {
      const sOrder = { todo: 0, in_progress: 1, done: 2 };
      list.sort((a, b) => sOrder[a.status] - sOrder[b.status]);
    }

    return list;
  }, [allTasks, statusFilter, search, sortBy]);

  // Status change handler
  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await updateStatus(taskId, status);
    // Update selected task if it's the one being changed
    if (selectedTask?.id === taskId) {
      setSelectedTask({ ...selectedTask, status });
    }
    if (status === 'done') toast.success('Task completed! 🎉');
  };

  // Delete handler
  const handleDelete = async (taskId: string) => {
    await remove(taskId);
    if (selectedTask?.id === taskId) {
      setSelectedTask(null);
    }
    toast.success('Task deleted');
  };

  // Click handler for opening details
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  // Filter options for FilterBar
  const filterOptions = [
    { value: 'all' as const, label: 'All', count: counts.all },
    { value: 'todo' as const, label: 'Todo', count: counts.todo },
    { value: 'in_progress' as const, label: 'In Progress', count: counts.in_progress },
    { value: 'done' as const, label: 'Done', count: counts.done },
  ];

  // Sort options
  const sortOptions = [
    { value: 'updated' as const, label: 'Recent' },
    { value: 'priority' as const, label: 'Priority' },
    { value: 'status' as const, label: 'Status' },
  ];

  // Loading state with skeleton
  if (bLoading || tLoading) {
    return (
      <div className="space-y-5">
        {/* Header skeleton */}
        <div className="space-y-1">
          <div className="h-6 w-20 rounded-md bg-[var(--gh-canvas-inset)] animate-pulse" />
          <div className="h-4 w-48 rounded-md bg-[var(--gh-canvas-inset)] animate-pulse" />
        </div>
        {/* Filter bar skeleton */}
        <div className="flex items-center gap-3">
          <div className="h-9 w-64 rounded-lg bg-[var(--gh-canvas-inset)] animate-pulse" />
          <div className="h-9 w-48 rounded-lg bg-[var(--gh-canvas-inset)] animate-pulse" />
        </div>
        {/* Task list skeleton */}
        <TaskRowSkeletonList count={6} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold text-[var(--gh-fg-default)]">Tasks</h1>
        <p className="text-sm text-[var(--gh-fg-muted)] mt-0.5">
          {counts.all} tasks across {branches.length} branches
        </p>
      </div>

      {/* Filter Bar */}
      <FilterBar
        filters={filterOptions}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search tasks…"
        sortOptions={sortOptions}
        sortValue={sortBy}
        onSortChange={setSortBy}
      />

      {/* Task List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<ListTodo size={32} />}
          title={search ? 'No matches' : 'No tasks'}
          description={
            search
              ? 'Try a different search term'
              : statusFilter === 'all'
                ? 'Create tasks inside branches to see them here.'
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
                branchName={branchMap[task.branch_id]}
                showBranch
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
        branchName={selectedTask ? branchMap[selectedTask.branch_id] : undefined}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />
    </div>
  );
}
