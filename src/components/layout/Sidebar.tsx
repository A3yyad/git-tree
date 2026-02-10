import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
        border-r border-[var(--gh-border-subtle)]
        ${collapsed ? 'w-14' : 'w-[220px]'}
      `}
    >
      {/* New Branch Button - NEUTRAL (NOT green) */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-3 pt-4 pb-2"
          >
            <button
              onClick={onNewBranch}
              className="flex w-full items-center justify-center gap-2
                h-9 rounded-md text-[13px] font-medium
                bg-[var(--gh-sidebar-hover)] text-[var(--gh-fg-on-emphasis)]
                border border-[var(--gh-border-default)]
                hover:bg-[#52525b] active:scale-[0.98]
                transition-all cursor-pointer"
            >
              <Plus size={15} strokeWidth={2} />
              New branch
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {collapsed && (
        <div className="px-2 pt-4 pb-2">
          <button
            onClick={onNewBranch}
            className="flex w-full items-center justify-center
              h-9 w-9 mx-auto rounded-md
              bg-[var(--gh-sidebar-hover)] text-[var(--gh-fg-on-emphasis)]
              border border-[var(--gh-border-default)]
              hover:bg-[#52525b] active:scale-[0.98]
              transition-all cursor-pointer"
            title="New branch"
          >
            <Plus size={15} strokeWidth={2} />
          </button>
        </div>
      )}

      <nav className="flex-1 py-2 space-y-1 px-2 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, shortcut }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={`
                relative flex items-center gap-3 px-3 py-2 text-[13px] font-medium
                rounded-md transition-colors no-underline group
                ${isActive
                  ? 'bg-[var(--gh-sidebar-active)] text-white'
                  : 'text-[var(--gh-sidebar-text)] hover:text-white hover:bg-[var(--gh-sidebar-hover)]'
                }
                ${collapsed ? 'justify-center px-0' : ''}
              `}
              title={collapsed ? label : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-white"
                  transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                />
              )}
              <Icon size={17} className="shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">{label}</span>
                  <kbd className="hidden xl:inline text-[10px] text-[var(--gh-sidebar-text)] opacity-40 group-hover:opacity-60 bg-[rgba(255,255,255,0.06)] px-1.5 py-0.5 rounded font-mono leading-none">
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
        className="flex items-center justify-center border-t border-[var(--gh-border-subtle)]
          h-11 text-[var(--gh-sidebar-text)] hover:text-white
          hover:bg-[var(--gh-sidebar-hover)] transition-colors cursor-pointer"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
      </button>
    </aside>
  );
}
