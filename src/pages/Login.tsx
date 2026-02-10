import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GitBranch } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function Login() {
  const { signIn, isConfigured } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isConfigured) {
      setError('Supabase is not configured. Running in demo mode.');
      return;
    }

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--gh-canvas-subtle)] p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <GitBranch size={36} className="text-[var(--gh-fg-default)]" />
          </div>
          <h1 className="text-xl font-bold text-[var(--gh-fg-default)]">Sign in to GitTree</h1>
        </div>

        <div className="rounded-[var(--gh-radius-lg)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-6">
          {!isConfigured && (
            <div className="mb-4 rounded-[var(--gh-radius-sm)] bg-[var(--gh-warning-subtle)] border border-[var(--gh-warning)]
              p-3 text-[11px] text-[var(--gh-warning)]">
              Supabase is not configured. Set <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> in your <code>.env</code> file.
              The app runs in demo mode without authentication.
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-[var(--gh-radius-sm)] bg-[var(--gh-danger-subtle)]
              border border-[var(--gh-danger)] p-3 text-xs text-[var(--gh-danger)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button type="submit" variant="primary" className="w-full" loading={loading}>
              Sign in
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-[var(--gh-fg-muted)]">
          New to GitTree?{' '}
          <Link to="/signup" className="text-[var(--gh-accent)] hover:underline">
            Create an account
          </Link>
        </p>

        <p className="mt-3 text-center">
          <Link to="/" className="text-xs text-[var(--gh-fg-subtle)] hover:text-[var(--gh-accent)]">
            ← Continue in demo mode
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
