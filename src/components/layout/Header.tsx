import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch, Moon, Sun, LogOut, User, Search,
  Command, ChevronDown,
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, profile, signOut, isConfigured } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* Ctrl/Cmd+K → focus search */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchFocused(true);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <header
      className="sticky top-0 z-40 flex h-12 items-center justify-between gap-4
        border-b border-[var(--gh-border-default)] bg-[var(--gh-header)]
        px-4 select-none"
    >
      {/* Left — logo */}
      <Link
        to="/"
        className="flex items-center gap-2 text-white no-underline shrink-0 hover:opacity-90 transition-opacity"
      >
        <GitBranch size={22} />
        <span className="text-sm font-bold tracking-tight hidden sm:inline">GitTree</span>
      </Link>

      {/* Center — search bar */}
      <div className="flex-1 max-w-md mx-auto">
        <div
          className={`
            relative flex items-center h-8 rounded-[var(--gh-radius-sm)]
            border transition-all duration-200
            ${searchFocused
              ? 'border-[var(--gh-accent)] bg-[var(--gh-canvas)] ring-1 ring-[var(--gh-accent)] shadow-sm'
              : 'border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.12)]'}
          `}
        >
          <Search size={14} className={`ml-2.5 shrink-0 ${searchFocused ? 'text-[var(--gh-fg-muted)]' : 'text-[rgba(255,255,255,0.5)]'}`} />
          <input
            type="text"
            placeholder="Search branches, tasks…"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className={`
              flex-1 h-full bg-transparent border-none outline-none px-2 text-xs
              placeholder:text-[rgba(255,255,255,0.4)]
              ${searchFocused ? 'text-[var(--gh-fg-default)]' : 'text-white'}
            `}
          />
          {!searchFocused && (
            <div className="flex items-center gap-0.5 mr-2 text-[10px] text-[rgba(255,255,255,0.35)]">
              <Command size={10} />
              <span>K</span>
            </div>
          )}
        </div>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-[var(--gh-radius-sm)] p-1.5 text-[rgba(255,255,255,0.7)]
            hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors cursor-pointer"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {/* User area */}
        {isConfigured && user ? (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-1.5 rounded-[var(--gh-radius-sm)] px-2 py-1
                text-[rgba(255,255,255,0.8)] hover:text-white hover:bg-[rgba(255,255,255,0.1)]
                transition-colors cursor-pointer"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full
                bg-[var(--gh-accent)] text-white text-[10px] font-bold">
                {profile?.full_name?.[0]?.toUpperCase() || <User size={12} />}
              </div>
              <ChevronDown size={12} className="opacity-60" />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-10 w-52 rounded-[var(--gh-radius-md)]
                    border border-[var(--gh-border-default)] bg-[var(--gh-overlay)]
                    shadow-[var(--gh-shadow-xl)] py-1 z-50"
                >
                  <div className="px-3 py-2 border-b border-[var(--gh-border-muted)]">
                    <p className="text-xs font-semibold text-[var(--gh-fg-default)] truncate">
                      {profile?.full_name || 'User'}
                    </p>
                    <p className="text-[11px] text-[var(--gh-fg-muted)] truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { signOut(); setUserMenuOpen(false); }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[var(--gh-fg-muted)]
                      hover:bg-[var(--gh-accent)] hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : !isConfigured ? (
          <span className="text-[10px] text-[rgba(255,255,255,0.5)] bg-[rgba(255,255,255,0.08)] px-2 py-1 rounded-[var(--gh-radius-sm)]">
            Demo Mode
          </span>
        ) : (
          <div className="flex items-center gap-1.5">
            <Link to="/login">
              <button className="h-7 px-3 text-xs font-medium text-[rgba(255,255,255,0.8)]
                hover:text-white transition-colors cursor-pointer rounded-[var(--gh-radius-sm)]
                hover:bg-[rgba(255,255,255,0.1)]">
                Sign in
              </button>
            </Link>
            <Link to="/signup">
              <button className="h-7 px-3 text-xs font-medium text-white bg-[var(--gh-accent)]
                rounded-[var(--gh-radius-sm)] hover:bg-[var(--gh-accent-emphasis)]
                transition-colors cursor-pointer border border-transparent">
                Sign up
              </button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
