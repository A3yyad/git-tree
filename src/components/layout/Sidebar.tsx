import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, GitBranch, FolderTree, ListTodo,
  Network, ChevronLeft, ChevronRight, Plus,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', shortcut: 'D' },
  { to: '/branches', icon: GitBranch, label: 'Branches', shortcut: 'B' },
  { to: '/tasks', icon: ListTodo, label: 'Tasks', shortcut: 'T' },
  { to: '/graph', icon: Network, label: 'Graph', shortcut: 'G' },
  { to: '/tree', icon: FolderTree, label: 'Repository', shortcut: 'R' },
];

interface SidebarProps {
  onNewBranch?: () => void;
}

export function Sidebar({ onNewBranch }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={`
        flex flex-col border-r border-[var(--gh-border-default)]
        bg-[var(--gh-canvas-subtle)] transition-all duration-200 shrink-0
        ${collapsed ? 'w-12' : 'w-52'}
      `}
    >
      {/* Quick action */}
      {!collapsed && (
        <div className="px-3 pt-3">
          <button
            onClick={onNewBranch}
            className="flex w-full items-center justify-center gap-1.5
              h-7 rounded-[var(--gh-radius-sm)] text-xs font-medium
              border border-dashed border-[var(--gh-border-default)]
              text-[var(--gh-fg-muted)] hover:text-[var(--gh-fg-default)]
              hover:border-[var(--gh-accent)] hover:bg-[var(--gh-accent-subtle)]
              transition-all cursor-pointer"
          >
            <Plus size={13} />
            New branch
          </button>
        </div>
      )}

      <nav className="flex-1 py-2 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label, shortcut }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={`
                relative flex items-center gap-2.5 mx-1.5 px-2.5 py-[7px] text-[13px] font-medium
                rounded-[var(--gh-radius-sm)] transition-colors no-underline
                ${isActive
                  ? 'bg-[var(--gh-canvas)] text-[var(--gh-fg-default)] shadow-[var(--gh-shadow-sm)]'
                  : 'text-[var(--gh-fg-muted)] hover:text-[var(--gh-fg-default)] hover:bg-[var(--gh-canvas)]'
                }
                ${collapsed ? 'justify-center px-0 mx-1' : ''}
              `}
              title={collapsed ? label : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[var(--gh-accent)]"
                  transition={{ type: 'spring', damping: 25, stiffness: 400 }}
                />
              )}
              <Icon size={16} className="shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">{label}</span>
                  <kbd className="hidden lg:inline text-[10px] text-[var(--gh-fg-subtle)] bg-[var(--gh-canvas-inset)] px-1 py-0.5 rounded font-mono leading-none">
                    {shortcut}
                  </kbd>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center border-t border-[var(--gh-border-default)]
          h-9 text-[var(--gh-fg-subtle)] hover:text-[var(--gh-fg-default)]
          hover:bg-[var(--gh-canvas)] transition-colors cursor-pointer"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
}
