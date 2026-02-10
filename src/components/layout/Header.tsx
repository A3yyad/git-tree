import { Link } from 'react-router-dom';
import { GitBranch, Moon, Sun, LogOut, User } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, profile, signOut, isConfigured } = useAuth();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-header-bg)] px-4">
      <Link
        to="/"
        className="flex items-center gap-2 text-white no-underline hover:no-underline"
      >
        <GitBranch size={24} />
        <span className="text-lg font-bold tracking-tight">GitTree</span>
      </Link>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="rounded-md p-2 text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {isConfigured && user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-accent)] text-white text-xs font-medium">
                {profile?.full_name?.[0]?.toUpperCase() || <User size={14} />}
              </div>
              <span className="hidden sm:inline">
                {profile?.full_name || user.email}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="text-gray-300 hover:text-white"
            >
              <LogOut size={16} />
            </Button>
          </div>
        ) : !isConfigured ? (
          <span className="text-xs text-gray-400 bg-yellow-900/30 px-2 py-1 rounded">
            Demo Mode
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white">
                Sign in
              </Button>
            </Link>
            <Link to="/signup">
              <Button variant="primary" size="sm">
                Sign up
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
