import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, GitBranch, FolderTree, ListTodo,
  Network, ChevronLeft, Plus, Settings, Moon, Sun,
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

/* Each nav item has its own accent color */
const navItems = [
  { to: '/', icon: Network, label: 'Graph', shortcut: 'G', color: 'var(--node-feature)' },          // Blue
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', shortcut: 'D', color: 'var(--node-release)' }, // Purple
  { to: '/branches', icon: GitBranch, label: 'Branches', shortcut: 'B', color: 'var(--gh-success)' },    // Green
  { to: '/tasks', icon: ListTodo, label: 'Tasks', shortcut: 'T', color: 'var(--node-dev)' },        // Amber
  { to: '/tree', icon: FolderTree, label: 'Repository', shortcut: 'R', color: 'var(--node-fix)' },  // Orange
];

interface SidebarProps {
  onNewBranch?: () => void;
}

export function Sidebar({ onNewBranch }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className={`
        relative flex flex-col shrink-0 transition-all duration-300 ease-out
        bg-gradient-to-b from-[var(--gh-sidebar)] to-[color-mix(in_srgb,var(--gh-sidebar)_95%,black)]
        border-r border-[var(--gh-border-subtle)]
        ${collapsed ? 'w-[60px]' : 'w-[240px]'}
      `}
    >
      {/* Logo / Brand Header */}
      <div className={`
        flex items-center gap-3 h-14 border-b border-[rgba(255,255,255,0.06)]
        ${collapsed ? 'justify-center px-2' : 'px-4'}
      `}>
        <div className="relative flex items-center justify-center w-8 h-8 rounded-lg
          bg-gradient-to-br from-[var(--node-feature)] to-[var(--node-dev)]
          shadow-[0_2px_8px_rgba(59,130,246,0.3)]">
          <Network size={16} className="text-white" strokeWidth={2.5} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col"
            >
              <span className="text-[15px] font-bold text-white tracking-tight">GitTree</span>
              <span className="text-[10px] text-[var(--gh-sidebar-text)] -mt-0.5">Branch Manager</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* New Branch Button */}
      <div className={`px-3 pt-4 pb-2 ${collapsed ? 'px-2' : ''}`}>
        <button
          onClick={onNewBranch}
          className={`
            flex items-center justify-center gap-2 rounded-lg font-medium
            bg-gradient-to-r from-[var(--node-feature)] to-[color-mix(in_srgb,var(--node-feature)_85%,var(--node-dev))]
            text-white shadow-[0_2px_8px_rgba(59,130,246,0.25)]
            hover:shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-110
            active:scale-[0.97] transition-all duration-200 cursor-pointer
            ${collapsed ? 'w-9 h-9 mx-auto' : 'w-full h-9 text-[13px]'}
          `}
          title={collapsed ? 'New branch' : undefined}
        >
          <Plus size={16} strokeWidth={2.5} />
          {!collapsed && <span>New branch</span>}
        </button>
      </div>

      {/* Section Label */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 pt-4 pb-2"
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--gh-sidebar-text)] opacity-60">
              Navigation
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav Items */}
      <nav className={`flex-1 space-y-1 overflow-y-auto ${collapsed ? 'px-2 pt-2' : 'px-3'}`}>
        {navItems.map(({ to, icon: Icon, label, shortcut, color }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={`
                relative flex items-center gap-3 py-2.5 text-[13px] font-medium
                rounded-lg transition-all duration-200 no-underline group
                ${collapsed ? 'justify-center px-0 w-9 h-9 mx-auto' : 'px-3'}
                ${isActive
                  ? 'bg-[rgba(255,255,255,0.1)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                  : 'text-[var(--gh-sidebar-text)] hover:text-white hover:bg-[rgba(255,255,255,0.06)]'
                }
              `}
              title={collapsed ? label : undefined}
            >
              {/* Active indicator - glowing left bar with item color */}
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className={`absolute top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full
                    ${collapsed ? '-left-1' : 'left-0'}
                  `}
                  style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
                  transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                />
              )}

              {/* Icon with item-specific color */}
              <Icon
                size={18}
                className={`shrink-0 transition-all duration-200
                  ${!collapsed ? 'group-hover:scale-110' : ''}
                `}
                style={{ color: isActive ? color : undefined }}
              />

              {!collapsed && (
                <>
                  <span className="flex-1">{label}</span>
                  <kbd className={`
                    text-[10px] font-mono leading-none px-1.5 py-0.5 rounded
                    transition-all duration-200
                    ${isActive
                      ? 'bg-[rgba(255,255,255,0.1)] text-white/70'
                      : 'bg-[rgba(255,255,255,0.04)] text-[var(--gh-sidebar-text)]/50 group-hover:bg-[rgba(255,255,255,0.08)] group-hover:text-white/60'
                    }
                  `}>
                    {shortcut}
                  </kbd>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Section */}
      <div className={`
        border-t border-[rgba(255,255,255,0.06)] py-2
        ${collapsed ? 'px-2' : 'px-3'}
      `}>
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className={`
            flex items-center gap-3 py-2 text-[13px] font-medium
            rounded-lg transition-all duration-200 cursor-pointer
            text-[var(--gh-sidebar-text)] hover:text-white hover:bg-[rgba(255,255,255,0.06)]
            ${collapsed ? 'justify-center w-9 h-9 mx-auto px-0' : 'w-full px-3'}
          `}
          title={collapsed ? (theme === 'dark' ? 'Light mode' : 'Dark mode') : undefined}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>}
        </button>

        {/* Settings */}
        <button
          className={`
            flex items-center gap-3 py-2 text-[13px] font-medium
            rounded-lg transition-all duration-200 cursor-pointer
            text-[var(--gh-sidebar-text)] hover:text-white hover:bg-[rgba(255,255,255,0.06)]
            ${collapsed ? 'justify-center w-9 h-9 mx-auto px-0' : 'w-full px-3'}
          `}
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={`
          flex items-center justify-center h-10
          border-t border-[rgba(255,255,255,0.06)]
          text-[var(--gh-sidebar-text)] hover:text-white
          hover:bg-[rgba(255,255,255,0.04)] transition-all duration-200 cursor-pointer
        `}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <motion.div
          animate={{ rotate: collapsed ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronLeft size={16} />
        </motion.div>
      </button>
    </aside>
  );
}
