import { GitBranch, ListTodo, MoreHorizontal, Archive, Trash2, CheckCircle2 } from 'lucide-react';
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

/* Get branch accent color based on name prefix */
function getBranchColor(name: string, status: string): string {
  if (status === 'archived') return 'var(--node-archived)';
  const lower = name.toLowerCase();
  if (lower === 'main' || lower === 'master') return 'var(--node-main)';
  if (lower.startsWith('dev') || lower === 'develop') return 'var(--node-dev)';
  if (lower.startsWith('feature/')) return 'var(--node-feature)';
  if (lower.startsWith('fix/') || lower.startsWith('hotfix/') || lower.startsWith('bugfix/')) return 'var(--node-fix)';
  if (lower.startsWith('release/')) return 'var(--node-release)';
  return 'var(--node-feature)';
}

export function BranchCard({ branch, onSelect, onArchive, onDelete }: BranchCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const color = getBranchColor(branch.name, branch.status);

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
  const isArchived = branch.status === 'archived';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isArchived ? 0.75 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -3, boxShadow: 'var(--gh-shadow-lg)' }}
      transition={{ duration: 0.2 }}
      className="group relative overflow-hidden rounded-xl border border-[var(--gh-border-default)]
        bg-[var(--gh-canvas)] transition-all cursor-pointer"
      onClick={() => onSelect(branch)}
    >
      {/* Colored top accent bar */}
      <div className="h-1" style={{ backgroundColor: color }} />
      
      {/* Background glow effect */}
      <div
        className="absolute top-0 right-0 w-32 h-32 opacity-[0.06] blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"
        style={{ backgroundColor: color }}
      />

      <div className="relative p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex items-center justify-center h-8 w-8 rounded-lg shrink-0"
              style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` }}
            >
              <GitBranch size={16} style={{ color }} />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-semibold text-[var(--gh-fg-default)] truncate block hover:text-[var(--gh-accent)]">
                {branch.name}
              </span>
              <span className="text-[10px] text-[var(--gh-fg-subtle)]">
                Updated {timeAgo}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
            <Badge 
              variant={branch.status === 'active' ? 'success' : 'default'} 
              dot
              className="text-[10px]"
            >
              {branch.status}
            </Badge>

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-lg p-1.5 text-[var(--gh-fg-subtle)]
                  hover:text-[var(--gh-fg-default)] hover:bg-[var(--gh-canvas-subtle)]
                  opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                aria-label="Branch actions"
              >
                <MoreHorizontal size={15} />
              </button>

              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute right-0 top-9 z-10 w-44 rounded-xl
                    border border-[var(--gh-border-default)] bg-[var(--gh-overlay)]
                    shadow-[var(--gh-shadow-xl)] py-1.5 overflow-hidden"
                >
                  <button
                    onClick={() => { onArchive(branch.id); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--gh-fg-default)]
                      hover:bg-[var(--gh-canvas-subtle)] transition-colors cursor-pointer"
                  >
                    <Archive size={14} className="text-[var(--gh-fg-muted)]" />
                    {branch.status === 'active' ? 'Archive branch' : 'Restore branch'}
                  </button>
                  <div className="my-1 border-t border-[var(--gh-border-muted)]" />
                  <button
                    onClick={() => { onDelete(branch.id); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--gh-danger)]
                      hover:bg-[var(--gh-danger-subtle)] transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                    Delete branch
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-[var(--gh-fg-muted)] line-clamp-2 leading-relaxed">
          {branch.description || 'No description provided'}
        </p>

        {/* Stats row */}
        <div className="mt-4 pt-3 border-t border-[var(--gh-border-muted)] flex items-center gap-4">
          {branch.task_count !== undefined && branch.task_count > 0 ? (
            <span 
              className="flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-full"
              style={{ 
                backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
                color: color
              }}
            >
              <ListTodo size={12} />
              {branch.task_count} task{branch.task_count !== 1 ? 's' : ''}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--gh-fg-subtle)]">
              <CheckCircle2 size={12} />
              No tasks
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
