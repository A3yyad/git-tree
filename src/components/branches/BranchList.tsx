import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { BranchCard } from './BranchCard';
import { CreateBranchModal } from './CreateBranchModal';
import { BranchDrawer } from './BranchDrawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonList } from '@/components/ui/Skeleton';
import { useBranches } from '@/hooks/useBranches';
import type { Branch } from '@/types/database';
import { GitBranch } from 'lucide-react';

export function BranchList() {
  const { branches, loading, createBranch, updateBranch, deleteBranch } = useBranches();
  const [showCreate, setShowCreate] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'archived'>('all');
  const [search, setSearch] = useState('');

  const filtered = branches
    .filter((b) => statusFilter === 'all' ? true : b.status === statusFilter)
    .filter((b) =>
      search === '' ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.description.toLowerCase().includes(search.toLowerCase())
    );

  const handleCreate = async (name: string, description: string) => {
    const { error } = await createBranch(name, description);
    if (error) throw new Error(error);
    toast.success(`Branch "${name}" created`);
  };

  const handleArchive = async (id: string) => {
    const branch = branches.find((b) => b.id === id);
    if (!branch) return;
    const newStatus = branch.status === 'active' ? 'archived' : 'active';
    await updateBranch(id, { status: newStatus });
    toast.success(`Branch ${newStatus === 'archived' ? 'archived' : 'restored'}`);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this branch? This cannot be undone.')) {
      await deleteBranch(id);
      if (selectedBranch?.id === id) setSelectedBranch(null);
      toast.success('Branch deleted');
    }
  };

  if (loading) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <div className="h-7 w-28 rounded bg-[var(--gh-canvas-inset)] animate-pulse" />
          <div className="h-8 w-28 rounded bg-[var(--gh-canvas-inset)] animate-pulse" />
        </div>
        <SkeletonList count={6} />
      </div>
    );
  }

  return (
    <div>
      {/* Page header */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-[var(--gh-fg-default)]">Branches</h1>
          <p className="text-xs text-[var(--gh-fg-muted)] mt-0.5">
            {branches.length} branch{branches.length !== 1 ? 'es' : ''}
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowCreate(true)}>
          <Plus size={14} />
          New branch
        </Button>
      </div>

      {/* Search + filters */}
      <div className="mb-4 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--gh-fg-subtle)]" />
          <input
            type="text"
            placeholder="Find a branch…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 pl-8 pr-3 rounded-[var(--gh-radius-sm)]
              border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
              text-xs text-[var(--gh-fg-default)] placeholder:text-[var(--gh-fg-subtle)]
              focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)] focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-1">
          <Filter size={13} className="text-[var(--gh-fg-subtle)] mr-1" />
          {(['all', 'active', 'archived'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer
                ${statusFilter === filter
                  ? 'bg-[var(--gh-accent)] text-white'
                  : 'bg-[var(--gh-canvas-inset)] text-[var(--gh-fg-muted)] hover:bg-[var(--gh-canvas-subtle)] hover:text-[var(--gh-fg-default)]'
                }
              `}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
              {filter !== 'all' && (
                <span className="ml-1 opacity-70">
                  ({branches.filter((b) => b.status === filter).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Branch grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<GitBranch size={32} />}
          title={search ? 'No matches' : 'No branches yet'}
          description={search ? 'Try a different search term' : 'Create your first branch to get started.'}
          action={
            !search ? (
              <Button variant="primary" size="sm" onClick={() => setShowCreate(true)}>
                <Plus size={14} /> Create branch
              </Button>
            ) : undefined
          }
        />
      ) : (
        <motion.div layout className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((branch) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                onSelect={setSelectedBranch}
                onArchive={handleArchive}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <CreateBranchModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />

      <BranchDrawer
        branch={selectedBranch}
        onClose={() => setSelectedBranch(null)}
      />
    </div>
  );
}
