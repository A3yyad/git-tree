import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GitBranch } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

/* Hero text animation — ChatGPT-style reveal */
const heroText = "Manage your branches visually";
const heroWords = heroText.split(' ');

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.3 }
  }
};

const wordVariants = {
  hidden: { opacity: 0, y: 10, filter: 'blur(4px)' },
  visible: { 
    opacity: 1, 
    y: 0, 
    filter: 'blur(0px)',
    transition: { duration: 0.4, ease: 'easeOut' as const }
  }
};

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
    <div className="flex min-h-screen bg-[var(--gh-canvas)]">
      {/* Left side — Hero section */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-zinc-900 p-12">
        <div className="max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800 border border-zinc-700">
                <GitBranch size={24} className="text-white" />
              </div>
              <span className="text-2xl font-bold text-white">GitTree</span>
            </div>
          </motion.div>

          {/* Animated hero text */}
          <motion.h1
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-4xl font-bold text-white leading-tight mb-4"
          >
            {heroWords.map((word, i) => (
              <motion.span
                key={i}
                variants={wordVariants}
                className="inline-block mr-3"
              >
                {word}
              </motion.span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.4 }}
            className="text-lg text-zinc-400"
          >
            The modern way to organize, track, and ship your features.
          </motion.p>

          {/* Feature highlights */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.4 }}
            className="mt-8 grid grid-cols-2 gap-4"
          >
            {[
              'Visual branch graph',
              'Task management',
              'Team collaboration',
              'Real-time updates',
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-zinc-500">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                {feature}
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right side — Login form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-4 flex justify-center lg:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
                <GitBranch size={24} className="text-[var(--gh-fg-default)]" />
              </div>
            </div>
            <h1 className="text-xl font-semibold text-[var(--gh-fg-default)]">Welcome back</h1>
            <p className="text-sm text-[var(--gh-fg-muted)] mt-1">Sign in to your account</p>
          </div>

          <div className="rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-6 shadow-sm">
            {!isConfigured && (
              <div className="mb-4 rounded-lg bg-[var(--gh-warning-subtle)] border border-[var(--gh-warning)]
                p-3 text-xs text-[var(--gh-warning)]">
                Supabase is not configured. Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your <code className="font-mono">.env</code> file.
                The app runs in demo mode without authentication.
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-lg bg-[var(--gh-danger-subtle)]
                border border-[var(--gh-danger)] p-3 text-sm text-[var(--gh-danger)]">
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

          <p className="mt-5 text-center text-sm text-[var(--gh-fg-muted)]">
            New to GitTree?{' '}
            <Link to="/signup" className="text-[var(--gh-info)] hover:underline font-medium">
              Create an account
            </Link>
          </p>

          <p className="mt-3 text-center">
            <Link to="/" className="text-sm text-[var(--gh-fg-subtle)] hover:text-[var(--gh-fg-muted)]">
              ← Continue in demo mode
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
