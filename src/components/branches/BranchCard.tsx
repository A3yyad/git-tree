import { Link } from 'react-router-dom';
import { GitBranch, Clock, ListTodo, MoreHorizontal, Archive, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { Branch } from '@/types/database';
import { useState, useRef, useEffect } from 'react';

interface BranchCardProps {
  branch: Branch;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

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

export function BranchCard({ branch, onArchive, onDelete }: BranchCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="group rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/branches/${branch.id}`}
          className="flex items-center gap-2 text-[var(--color-accent)] font-semibold text-sm hover:underline"
        >
          <GitBranch size={16} className="shrink-0" />
          <span className="truncate">{branch.name}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant={branch.status === 'active' ? 'success' : 'default'}>
            {branch.status}
          </Badge>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-text)]
                hover:bg-[var(--color-bg-secondary)] opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
              aria-label="Branch actions"
            >
              <MoreHorizontal size={16} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-8 z-10 w-40 rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] shadow-lg py-1">
                <button
                  onClick={() => { onArchive(branch.id); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-secondary)]
                    hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text)] cursor-pointer"
                >
                  <Archive size={14} />
                  {branch.status === 'active' ? 'Archive' : 'Restore'}
                </button>
                <button
                  onClick={() => { onDelete(branch.id); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[var(--color-danger)]
                    hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-sm text-[var(--color-text-secondary)] line-clamp-2">
        {branch.description}
      </p>

      <div className="mt-3 flex items-center gap-4 text-xs text-[var(--color-text-tertiary)]">
        <span className="flex items-center gap-1">
          <Clock size={12} />
          {timeAgo(branch.updated_at)}
        </span>
        {branch.task_count !== undefined && (
          <span className="flex items-center gap-1">
            <ListTodo size={12} />
            {branch.task_count} tasks
          </span>
        )}
      </div>
    </div>
  );
}
