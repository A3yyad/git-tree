import { Link } from 'react-router-dom';
import { GitBranch, ListTodo, FolderTree, ArrowRight } from 'lucide-react';
import { useBranches } from '@/hooks/useBranches';
import { Badge } from '@/components/ui/Badge';

export function Dashboard() {
  const { branches, loading } = useBranches();

  const activeBranches = branches.filter((b) => b.status === 'active');
  const totalTasks = branches.reduce((acc, b) => acc + (b.task_count || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Dashboard</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Overview of your branches and tasks
        </p>
      </div>

      {/* Stats cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <GitBranch size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-text)]">{activeBranches.length}</p>
              <p className="text-xs text-[var(--color-text-secondary)]">Active branches</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <ListTodo size={20} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-text)]">{totalTasks}</p>
              <p className="text-xs text-[var(--color-text-secondary)]">Total tasks</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <FolderTree size={20} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-text)]">{branches.length}</p>
              <p className="text-xs text-[var(--color-text-secondary)]">Total branches</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent branches */}
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-3">
          <h2 className="text-sm font-semibold text-[var(--color-text)]">Recent branches</h2>
          <Link
            to="/branches"
            className="flex items-center gap-1 text-xs text-[var(--color-accent)] hover:underline"
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {activeBranches.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-[var(--color-text-secondary)]">
              No active branches.{' '}
              <Link to="/branches" className="text-[var(--color-accent)]">
                Create one
              </Link>
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {activeBranches.slice(0, 5).map((branch) => (
              <li key={branch.id}>
                <Link
                  to={`/branches/${branch.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-[var(--color-bg-secondary)] transition-colors no-underline"
                >
                  <div className="flex items-center gap-3">
                    <GitBranch size={16} className="text-[var(--color-text-tertiary)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--color-accent)]">{branch.name}</p>
                      <p className="text-xs text-[var(--color-text-secondary)] line-clamp-1">
                        {branch.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {branch.task_count !== undefined && branch.task_count > 0 && (
                      <Badge variant="info">{branch.task_count} tasks</Badge>
                    )}
                    <ArrowRight size={14} className="text-[var(--color-text-tertiary)]" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
