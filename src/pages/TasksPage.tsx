import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, ListTodo, Circle, Loader2, CheckCircle2,
  Trash2, Flag, Calendar, GitBranch,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/Badge';
import { StatusChip } from '@/components/ui/StatusChip';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonList } from '@/components/ui/Skeleton';
import { useBranches } from '@/hooks/useBranches';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskStatus } from '@/types/database';

/* Collect tasks across branches */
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

const priorityConfig = {
  low: { variant: 'default' as const, label: 'Low' },
  medium: { variant: 'warning' as const, label: 'Med' },
  high: { variant: 'danger' as const, label: 'High' },
};
const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'done'];

export function TasksPage() {
  const { branches, loading: bLoading } = useBranches();
  const branchIds = branches.map((b) => b.id);
  const { allTasks, loading: tLoading, updateStatus, remove } = useAllTasks(branchIds);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [sortBy, setSortBy] = useState<'updated' | 'priority' | 'status'>('updated');

  const branchMap = useMemo(() => {
    const m: Record<string, string> = {};
    branches.forEach((b) => { m[b.id] = b.name; });
    return m;
  }, [branches]);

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

  const counts = {
    all: allTasks.length,
    todo: allTasks.filter((t) => t.status === 'todo').length,
    in_progress: allTasks.filter((t) => t.status === 'in_progress').length,
    done: allTasks.filter((t) => t.status === 'done').length,
  };

  const cycleStatus = async (taskId: string, current: TaskStatus) => {
    const next = statusFlow[(statusFlow.indexOf(current) + 1) % statusFlow.length];
    await updateStatus(taskId, next);
    if (next === 'done') toast.success('Task completed! 🎉');
  };

  const handleDelete = async (taskId: string) => {
    await remove(taskId);
    toast.success('Task deleted');
  };

  if (bLoading || tLoading) {
    return (
      <div>
        <div className="h-7 w-24 rounded bg-[var(--gh-canvas-inset)] animate-pulse mb-6" />
        <SkeletonList count={6} />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-lg font-bold text-[var(--gh-fg-default)]">Tasks</h1>
        <p className="text-xs text-[var(--gh-fg-muted)] mt-0.5">
          All tasks across {branches.length} branches
        </p>
      </div>

      {/* Search + Filters */}
      <div className="mb-4 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--gh-fg-subtle)]" />
          <input
            type="text"
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 pl-8 pr-3 rounded-[var(--gh-radius-sm)]
              border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
              text-xs text-[var(--gh-fg-default)] placeholder:text-[var(--gh-fg-subtle)]
              focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)] focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-1">
          <Filter size={12} className="text-[var(--gh-fg-subtle)] mr-1" />
          {(['all', 'todo', 'in_progress', 'done'] as const).map((f) => {
            const labels: Record<string, string> = { all: 'All', todo: 'Todo', in_progress: 'In progress', done: 'Done' };
            return (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer
                  ${statusFilter === f
                    ? 'bg-[var(--gh-accent)] text-white'
                    : 'bg-[var(--gh-canvas-inset)] text-[var(--gh-fg-muted)] hover:text-[var(--gh-fg-default)]'
                  }
                `}
              >
                {labels[f]} ({counts[f]})
              </button>
            );
          })}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'updated' | 'priority' | 'status')}
          className="h-8 rounded-[var(--gh-radius-sm)] border border-[var(--gh-border-default)]
            bg-[var(--gh-canvas)] text-xs text-[var(--gh-fg-muted)] px-2
            focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)] cursor-pointer"
        >
          <option value="updated">Recent</option>
          <option value="priority">Priority</option>
          <option value="status">Status</option>
        </select>
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<ListTodo size={32} />}
          title={search ? 'No matches' : 'No tasks'}
          description={search ? 'Try a different search term' : 'Create tasks inside branches to see them here.'}
        />
      ) : (
        <motion.div layout className="space-y-1.5">
          <AnimatePresence>
            {filtered.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`
                  group flex items-start gap-2.5 rounded-[var(--gh-radius-md)]
                  border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
                  px-3 py-2.5 transition-all hover:shadow-[var(--gh-shadow-sm)]
                  ${task.status === 'done' ? 'opacity-60' : ''}
                `}
              >
                <button
                  onClick={() => cycleStatus(task.id, task.status)}
                  className="mt-0.5 shrink-0 cursor-pointer hover:scale-110 transition-transform"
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
                    <p className="text-[11px] text-[var(--gh-fg-muted)] line-clamp-1 mt-0.5">{task.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <StatusChip status={task.status} size="sm" />
                    {task.priority && (
                      <Badge variant={priorityConfig[task.priority].variant}>
                        <Flag size={9} className="mr-0.5" />{priorityConfig[task.priority].label}
                      </Badge>
                    )}
                    <span className="flex items-center gap-0.5 text-[10px] text-[var(--gh-fg-subtle)]">
                      <GitBranch size={10} />
                      {branchMap[task.branch_id] || 'unknown'}
                    </span>
                    {task.due_date && (
                      <span className="flex items-center gap-0.5 text-[10px] text-[var(--gh-fg-subtle)]">
                        <Calendar size={10} />
                        {formatDistanceToNow(new Date(task.due_date), { addSuffix: true })}
                      </span>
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
        </motion.div>
      )}
    </div>
  );
}
