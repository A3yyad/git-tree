import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, GitBranch, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/Badge';
import { TaskList } from '@/components/tasks/TaskList';
import { useBranches } from '@/hooks/useBranches';
import { SkeletonList } from '@/components/ui/Skeleton';

export function BranchDetail() {
  const { id } = useParams<{ id: string }>();
  const { branches, loading } = useBranches();
  const branch = branches.find((b) => b.id === id);

  if (loading) {
    return (
      <div className="max-w-3xl">
        <SkeletonList count={3} />
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm font-medium text-[var(--gh-fg-default)]">Branch not found</p>
        <Link
          to="/branches"
          className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--gh-accent)]"
        >
          <ArrowLeft size={13} />
          Back to branches
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <Link
        to="/branches"
        className="mb-4 inline-flex items-center gap-1 text-xs text-[var(--gh-fg-muted)]
          hover:text-[var(--gh-accent)] no-underline transition-colors"
      >
        <ArrowLeft size={13} />
        All branches
      </Link>

      {/* Branch header */}
      <div className="mb-6 rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <GitBranch size={20} className="text-[var(--gh-accent)] shrink-0" />
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[var(--gh-fg-default)] truncate">{branch.name}</h1>
              <p className="mt-1 text-xs text-[var(--gh-fg-muted)]">{branch.description}</p>
            </div>
          </div>
          <Badge variant={branch.status === 'active' ? 'success' : 'default'} dot>
            {branch.status}
          </Badge>
        </div>

        <div className="mt-4 flex items-center gap-4 text-[11px] text-[var(--gh-fg-subtle)]
          border-t border-[var(--gh-border-muted)] pt-3">
          <span className="flex items-center gap-1">
            <Clock size={11} />
            Created {formatDistanceToNow(new Date(branch.created_at), { addSuffix: true })}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} />
            Updated {formatDistanceToNow(new Date(branch.updated_at), { addSuffix: true })}
          </span>
        </div>
      </div>

      <TaskList branchId={branch.id} />
    </div>
  );
}
