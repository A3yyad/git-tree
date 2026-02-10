import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, GitBranch, FolderTree, ListTodo,
  Network, ChevronLeft, ChevronRight, Plus,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: Network, label: 'Graph', shortcut: 'G' },
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', shortcut: 'D' },
  { to: '/branches', icon: GitBranch, label: 'Branches', shortcut: 'B' },
  { to: '/tasks', icon: ListTodo, label: 'Tasks', shortcut: 'T' },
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
        flex flex-col bg-[var(--gh-sidebar)] transition-all duration-200 shrink-0
        border-r border-[var(--gh-border-muted)]
        ${collapsed ? 'w-14' : 'w-56'}
      `}
    >
      {/* Quick action */}
      {!collapsed && (
        <div className="px-3 pt-4 pb-1">
          <button
            onClick={onNewBranch}
            className="flex w-full items-center justify-center gap-1.5
              h-8 rounded-[var(--gh-radius-sm)] text-xs font-medium
              bg-[var(--gh-sidebar-accent)] text-black
              hover:brightness-110 active:scale-[0.98]
              transition-all cursor-pointer"
          >
            <Plus size={14} />
            New branch
          </button>
        </div>
      )}

      <nav className="flex-1 py-3 space-y-0.5 px-2">
        {navItems.map(({ to, icon: Icon, label, shortcut }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={`
                relative flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium
                rounded-[var(--gh-radius-sm)] transition-all no-underline
                ${isActive
                  ? 'bg-[var(--gh-sidebar-active)] text-white'
                  : 'text-[var(--gh-sidebar-text)] hover:text-white hover:bg-[rgba(255,255,255,0.06)]'
                }
                ${collapsed ? 'justify-center px-2' : ''}
              `}
              title={collapsed ? label : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[var(--gh-sidebar-accent)]"
                  transition={{ type: 'spring', damping: 25, stiffness: 400 }}
                />
              )}
              <Icon size={16} className="shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">{label}</span>
                  <kbd className="hidden lg:inline text-[10px] text-[var(--gh-sidebar-text)] opacity-50 bg-[rgba(255,255,255,0.05)] px-1.5 py-0.5 rounded font-mono leading-none">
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
        className="flex items-center justify-center border-t border-[rgba(255,255,255,0.06)]
          h-10 text-[var(--gh-sidebar-text)] hover:text-white
          hover:bg-[rgba(255,255,255,0.04)] transition-colors cursor-pointer"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
}
