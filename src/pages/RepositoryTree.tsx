import { FileTree } from '@/components/tree/FileTree';
import { mockTreeData } from '@/lib/mock-tree';

export function RepositoryTree() {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Repository</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Browse the project file tree
        </p>
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
        <div className="border-b border-[var(--color-border)] pb-3 mb-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-[var(--color-text)]">gittree</span>
            <span className="text-[var(--color-text-tertiary)]">/</span>
            <span className="rounded bg-[var(--color-bg-secondary)] px-2 py-0.5 text-xs text-[var(--color-text-secondary)]">
              main
            </span>
          </div>
        </div>
        <FileTree data={mockTreeData} />
      </div>
    </div>
  );
}
