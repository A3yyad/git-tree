import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Branch } from '@/types/database';

// Demo data for when Supabase is not configured
const demoBranches: Branch[] = [
  {
    id: '1',
    name: 'feature/user-auth',
    description: 'Implement user authentication with email/password login and signup flows',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    task_count: 4,
  },
  {
    id: '2',
    name: 'feature/dashboard',
    description: 'Build the main dashboard with branch overview and recent activity',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    task_count: 6,
  },
  {
    id: '3',
    name: 'fix/sidebar-navigation',
    description: 'Fix sidebar collapse behavior on mobile viewports',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    updated_at: new Date().toISOString(),
    task_count: 2,
  },
  {
    id: '4',
    name: 'feature/dark-mode',
    description: 'Add dark mode support with theme persistence',
    status: 'archived',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    task_count: 3,
  },
];

export function useBranches() {
  const { user } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBranches = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!isSupabaseConfigured) {
      setBranches(demoBranches);
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from('branches')
      .select('*, creator:profiles!branches_created_by_fkey(*)')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setBranches((data as Branch[]) || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  const createBranch = async (name: string, description: string) => {
    if (!isSupabaseConfigured) {
      const newBranch: Branch = {
        id: crypto.randomUUID(),
        name,
        description,
        status: 'active',
        created_by: 'demo-user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        task_count: 0,
      };
      setBranches((prev) => [newBranch, ...prev]);
      return { data: newBranch, error: null };
    }

    if (!user) return { data: null, error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('branches')
      .insert({ name, description, created_by: user.id })
      .select('*, creator:profiles!branches_created_by_fkey(*)')
      .single();

    if (data) {
      setBranches((prev) => [data as Branch, ...prev]);
      // Auto-add creator as owner member
      await supabase
        .from('branch_members')
        .insert({ branch_id: data.id, user_id: user.id, role: 'owner' });
    }

    return { data: data as Branch | null, error: error?.message || null };
  };

  const updateBranch = async (id: string, updates: Partial<Branch>) => {
    if (!isSupabaseConfigured) {
      setBranches((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...updates, updated_at: new Date().toISOString() } : b))
      );
      return { error: null };
    }

    const { error } = await supabase
      .from('branches')
      .update(updates)
      .eq('id', id);

    if (!error) {
      setBranches((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
      );
    }

    return { error: error?.message || null };
  };

  const deleteBranch = async (id: string) => {
    if (!isSupabaseConfigured) {
      setBranches((prev) => prev.filter((b) => b.id !== id));
      return { error: null };
    }

    const { error } = await supabase.from('branches').delete().eq('id', id);

    if (!error) {
      setBranches((prev) => prev.filter((b) => b.id !== id));
    }

    return { error: error?.message || null };
  };

  return {
    branches,
    loading,
    error,
    createBranch,
    updateBranch,
    deleteBranch,
    refetch: fetchBranches,
  };
}
