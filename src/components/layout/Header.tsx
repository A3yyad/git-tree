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
      className="sticky top-0 z-40 flex h-13 items-center justify-between gap-4
        border-b border-[var(--gh-border-subtle)] bg-[var(--gh-header-bg)]
        px-4 select-none"
    >
      {/* Left — logo */}
      <Link
        to="/"
        className="flex items-center gap-2.5 text-white no-underline shrink-0 hover:opacity-90 transition-opacity"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 border border-zinc-700">
          <GitBranch size={17} className="text-white" />
        </div>
        <span className="text-[15px] font-semibold tracking-tight hidden sm:inline text-white">GitTree</span>
      </Link>

      {/* Center — search bar */}
      <div className="flex-1 max-w-lg mx-auto">
        <div
          className={`
            relative flex items-center h-9 rounded-lg
            border transition-all duration-200
            ${searchFocused
              ? 'border-zinc-500 bg-[var(--gh-header-input)] ring-1 ring-zinc-500/30'
              : 'border-zinc-700 bg-[var(--gh-header-input)] hover:border-zinc-600'}
          `}
        >
          <Search size={15} className={`ml-3 shrink-0 ${searchFocused ? 'text-zinc-300' : 'text-zinc-500'}`} />
          <input
            type="text"
            placeholder="Search branches, tasks…"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className={`
              flex-1 h-full bg-transparent border-none outline-none px-2.5 text-[13px]
              placeholder:text-zinc-500
              ${searchFocused ? 'text-white' : 'text-zinc-300'}
            `}
          />
          {!searchFocused && (
            <div className="flex items-center gap-0.5 mr-2.5 text-[10px] text-zinc-500
              border border-zinc-700 rounded px-1.5 py-0.5">
              <Command size={10} />
              <span>K</span>
            </div>
          )}
        </div>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-zinc-400
            hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        {isConfigured && user ? (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5
                text-zinc-300 hover:text-white hover:bg-zinc-800
                transition-colors cursor-pointer"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full
                bg-zinc-700 text-white text-[11px] font-semibold">
                {profile?.full_name?.[0]?.toUpperCase() || <User size={14} />}
              </div>
              <ChevronDown size={13} className="text-zinc-500" />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute right-0 top-12 w-56 rounded-xl
                    border border-[var(--gh-border-default)] bg-[var(--gh-overlay)]
                    shadow-[var(--gh-shadow-xl)] py-1.5 z-50 overflow-hidden"
                >
                  <div className="px-3 py-2.5 border-b border-[var(--gh-border-muted)]">
                    <p className="text-sm font-semibold text-[var(--gh-fg-default)] truncate">
                      {profile?.full_name || 'User'}
                    </p>
                    <p className="text-xs text-[var(--gh-fg-muted)] truncate mt-0.5">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { signOut(); setUserMenuOpen(false); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--gh-fg-muted)]
                      hover:bg-[var(--gh-danger)] hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : !isConfigured ? (
          <span className="text-[11px] text-zinc-500 bg-zinc-800 px-2.5 py-1 rounded-lg border border-zinc-700">
            Demo Mode
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login">
              <button className="h-8 px-3.5 text-[13px] font-medium text-zinc-300
                hover:text-white transition-colors cursor-pointer rounded-lg
                hover:bg-zinc-800">
                Sign in
              </button>
            </Link>
            <Link to="/signup">
              <button className="h-8 px-3.5 text-[13px] font-medium text-white bg-zinc-700
                rounded-lg hover:bg-zinc-600
                transition-all cursor-pointer border border-zinc-600">
                Sign up
              </button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
