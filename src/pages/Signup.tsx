import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GitBranch } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function Signup() {
  const { signUp, isConfigured } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isConfigured) {
      setError('Supabase is not configured. Running in demo mode.');
      return;
    }

    if (!fullName || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--gh-canvas-subtle)] p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm text-center"
        >
          <div className="mb-4 flex justify-center">
            <GitBranch size={36} className="text-[var(--gh-success)]" />
          </div>
          <h1 className="text-xl font-bold text-[var(--gh-fg-default)] mb-2">Check your email</h1>
          <p className="text-xs text-[var(--gh-fg-muted)] mb-6">
            We've sent a confirmation link to <strong>{email}</strong>.
            Click the link to activate your account.
          </p>
          <Button variant="secondary" size="sm" onClick={() => navigate('/login')}>
            Back to sign in
          </Button>
        </motion.div>
      </div>
    );
  }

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
          <h1 className="text-xl font-bold text-[var(--gh-fg-default)]">Create your account</h1>
        </div>

        <div className="rounded-[var(--gh-radius-lg)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-6">
          {!isConfigured && (
            <div className="mb-4 rounded-[var(--gh-radius-sm)] bg-[var(--gh-warning-subtle)] border border-[var(--gh-warning)]
              p-3 text-[11px] text-[var(--gh-warning)]">
              Supabase is not configured. Authentication requires a Supabase project.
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
              label="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
            />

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
              placeholder="Min. 6 characters"
            />

            <Input
              label="Confirm password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button type="submit" variant="primary" className="w-full" loading={loading}>
              Create account
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-[var(--gh-fg-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="text-[var(--gh-accent)] hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
