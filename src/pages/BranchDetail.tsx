import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, GitBranch, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { TaskList } from '@/components/tasks/TaskList';
import { useBranches } from '@/hooks/useBranches';

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  const intervals: [number, string][] = [
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ];
  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

export function BranchDetail() {
  const { id } = useParams<{ id: string }>();
  const { branches, loading } = useBranches();
  const branch = branches.find((b) => b.id === id);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-medium text-[var(--color-text)]">Branch not found</p>
        <Link
          to="/branches"
          className="mt-2 inline-flex items-center gap-1 text-sm text-[var(--color-accent)]"
        >
          <ArrowLeft size={14} />
          Back to branches
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <Link
        to="/branches"
        className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] no-underline"
      >
        <ArrowLeft size={14} />
        All branches
      </Link>

      {/* Branch header */}
      <div className="mb-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <GitBranch size={22} className="text-[var(--color-accent)] shrink-0" />
            <div>
              <h1 className="text-xl font-bold text-[var(--color-text)]">{branch.name}</h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {branch.description}
              </p>
            </div>
          </div>
          <Badge variant={branch.status === 'active' ? 'success' : 'default'}>
            {branch.status}
          </Badge>
        </div>

        <div className="mt-4 flex items-center gap-4 text-xs text-[var(--color-text-tertiary)] border-t border-[var(--color-border)] pt-3">
          <span className="flex items-center gap-1">
            <Clock size={12} />
            Created {timeAgo(branch.created_at)}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            Updated {timeAgo(branch.updated_at)}
          </span>
        </div>
      </div>

      {/* Tasks section */}
      <TaskList branchId={branch.id} />
    </div>
  );
}
