import { FileTree } from '@/components/tree/FileTree';
import { mockTreeData } from '@/lib/mock-tree';

export function RepositoryTree() {
  return (
    <div className="max-w-3xl">
      <div className="mb-5">
        <h1 className="text-lg font-bold text-[var(--gh-fg-default)]">Repository</h1>
        <p className="text-xs text-[var(--gh-fg-muted)] mt-0.5">
          Browse the project file tree
        </p>
      </div>

      <div className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-4">
        <div className="border-b border-[var(--gh-border-muted)] pb-3 mb-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[var(--gh-fg-default)]">gittree</span>
            <span className="text-[var(--gh-fg-subtle)]">/</span>
            <span className="rounded-[var(--gh-radius-sm)] bg-[var(--gh-canvas-inset)] px-2 py-0.5 text-[11px] text-[var(--gh-fg-muted)]">
              main
            </span>
          </div>
        </div>
        <FileTree data={mockTreeData} />
      </div>
    </div>
  );
}
