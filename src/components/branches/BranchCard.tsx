import { GitBranch, Clock, ListTodo, MoreHorizontal, Archive, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/Badge';
import type { Branch } from '@/types/database';
import { useState, useRef, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface BranchCardProps {
  branch: Branch;
  onSelect: (branch: Branch) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export function BranchCard({ branch, onSelect, onArchive, onDelete }: BranchCardProps) {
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

  const timeAgo = formatDistanceToNow(new Date(branch.updated_at), { addSuffix: true });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="group rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)]
        bg-[var(--gh-canvas)] p-4 transition-shadow hover:shadow-[var(--gh-shadow-md)]
        cursor-pointer"
      onClick={() => onSelect(branch)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <GitBranch size={15} className="text-[var(--gh-fg-subtle)] shrink-0" />
          <span className="text-sm font-semibold text-[var(--gh-accent)] truncate hover:underline">
            {branch.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <Badge variant={branch.status === 'active' ? 'success' : 'default'} dot>
            {branch.status}
          </Badge>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-[var(--gh-radius-sm)] p-1 text-[var(--gh-fg-subtle)]
                hover:text-[var(--gh-fg-default)] hover:bg-[var(--gh-canvas-subtle)]
                opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
              aria-label="Branch actions"
            >
              <MoreHorizontal size={15} />
            </button>

            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 top-8 z-10 w-40 rounded-[var(--gh-radius-md)]
                  border border-[var(--gh-border-default)] bg-[var(--gh-overlay)]
                  shadow-[var(--gh-shadow-lg)] py-1"
              >
                <button
                  onClick={() => { onArchive(branch.id); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-[var(--gh-fg-muted)]
                    hover:bg-[var(--gh-accent)] hover:text-white transition-colors cursor-pointer"
                >
                  <Archive size={13} />
                  {branch.status === 'active' ? 'Archive' : 'Restore'}
                </button>
                <button
                  onClick={() => { onDelete(branch.id); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-[var(--gh-danger)]
                    hover:bg-[var(--gh-danger)] hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs text-[var(--gh-fg-muted)] line-clamp-2 leading-relaxed">
        {branch.description}
      </p>

      <div className="mt-3 flex items-center gap-3 text-[11px] text-[var(--gh-fg-subtle)]">
        <span className="flex items-center gap-1">
          <Clock size={11} />
          {timeAgo}
        </span>
        {branch.task_count !== undefined && (
          <span className="flex items-center gap-1">
            <ListTodo size={11} />
            {branch.task_count} tasks
          </span>
        )}
      </div>
    </motion.div>
  );
}
