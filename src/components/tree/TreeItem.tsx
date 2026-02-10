import { useState, useCallback } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from 'lucide-react';
import type { TreeNode } from '@/types/database';

interface TreeItemProps {
  node: TreeNode;
  depth: number;
  selectedPath: string | null;
  onSelect: (path: string) => void;
}

export function TreeItem({ node, depth, selectedPath, onSelect }: TreeItemProps) {
  const [expanded, setExpanded] = useState(depth < 1);
  const isFolder = node.type === 'folder';
  const isSelected = selectedPath === node.path;

  const handleClick = useCallback(() => {
    if (isFolder) {
      setExpanded((prev) => !prev);
    }
    onSelect(node.path);
  }, [isFolder, node.path, onSelect]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick();
      }
      if (isFolder) {
        if (e.key === 'ArrowRight' && !expanded) {
          e.preventDefault();
          setExpanded(true);
        }
        if (e.key === 'ArrowLeft' && expanded) {
          e.preventDefault();
          setExpanded(false);
        }
      }
    },
    [handleClick, isFolder, expanded]
  );

  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase();
    const colorMap: Record<string, string> = {
      ts: 'text-blue-500',
      tsx: 'text-blue-400',
      js: 'text-yellow-500',
      jsx: 'text-yellow-400',
      css: 'text-purple-500',
      html: 'text-orange-500',
      json: 'text-yellow-600',
      md: 'text-gray-400',
      sql: 'text-green-500',
      svg: 'text-pink-400',
    };
    return <File size={16} className={colorMap[ext || ''] || 'text-[var(--color-text-tertiary)]'} />;
  };

  return (
    <div role="treeitem" aria-expanded={isFolder ? expanded : undefined}>
      <div
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        className={`
          flex items-center gap-1.5 py-1 px-2 cursor-pointer rounded-md
          text-sm select-none transition-colors
          hover:bg-[var(--color-bg-tertiary)]
          ${isSelected ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)]' : 'text-[var(--color-text)]'}
        `}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {isFolder ? (
          <>
            <span className="text-[var(--color-text-tertiary)]">
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </span>
            {expanded ? (
              <FolderOpen size={16} className="text-[var(--color-accent)] shrink-0" />
            ) : (
              <Folder size={16} className="text-[var(--color-accent)] shrink-0" />
            )}
          </>
        ) : (
          <>
            <span className="w-3.5" />
            {getFileIcon(node.name)}
          </>
        )}
        <span className="truncate">{node.name}</span>
      </div>

      {isFolder && expanded && node.children && (
        <div role="group">
          {node.children.map((child) => (
            <TreeItem
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
