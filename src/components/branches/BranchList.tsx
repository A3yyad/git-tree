import { useState } from 'react';
import { Plus, Filter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { BranchCard } from './BranchCard';
import { CreateBranchModal } from './CreateBranchModal';
import { useBranches } from '@/hooks/useBranches';

export function BranchList() {
  const { branches, loading, createBranch, updateBranch, deleteBranch } = useBranches();
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'archived'>('all');

  const filtered = branches.filter((b) =>
    statusFilter === 'all' ? true : b.status === statusFilter
  );

  const handleCreate = async (name: string, description: string) => {
    const { error } = await createBranch(name, description);
    if (error) throw new Error(error);
  };

  const handleArchive = async (id: string) => {
    const branch = branches.find((b) => b.id === id);
    if (!branch) return;
    await updateBranch(id, {
      status: branch.status === 'active' ? 'archived' : 'active',
    });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this branch? This cannot be undone.')) {
      await deleteBranch(id);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Branches</h1>
        <Button variant="primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} />
          New branch
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Filter size={14} className="text-[var(--color-text-tertiary)]" />
        {(['all', 'active', 'archived'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setStatusFilter(filter)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer
              ${
                statusFilter === filter
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)]'
              }
            `}
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1)}
            {filter !== 'all' && (
              <span className="ml-1.5 opacity-75">
                ({branches.filter((b) => b.status === filter).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--color-border)] p-12 text-center">
          <p className="text-[var(--color-text-secondary)]">
            {statusFilter === 'all'
              ? 'No branches yet. Create your first branch to get started.'
              : `No ${statusFilter} branches.`}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((branch) => (
            <BranchCard
              key={branch.id}
              branch={branch}
              onArchive={handleArchive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <CreateBranchModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
