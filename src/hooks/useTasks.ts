import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Task, TaskStatus } from '@/types/database';

const demoTasks: Record<string, Task[]> = {
  '1': [
    { id: 't1', branch_id: '1', title: 'Set up Supabase Auth', description: 'Configure Supabase client with auth providers', status: 'done', priority: 'high', assigned_to: null, created_by: 'demo-user', position: 0, due_date: null, created_at: new Date(Date.now() - 86400000 * 4).toISOString(), updated_at: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 't2', branch_id: '1', title: 'Build login page', description: 'Create login form with email/password', status: 'done', priority: 'high', assigned_to: null, created_by: 'demo-user', position: 1, due_date: null, created_at: new Date(Date.now() - 86400000 * 3).toISOString(), updated_at: new Date(Date.now() - 86400000 * 1).toISOString() },
    { id: 't3', branch_id: '1', title: 'Build signup page', description: 'Create registration form with validation', status: 'in_progress', priority: 'medium', assigned_to: null, created_by: 'demo-user', position: 2, due_date: new Date(Date.now() + 86400000 * 2).toISOString(), created_at: new Date(Date.now() - 86400000 * 2).toISOString(), updated_at: new Date().toISOString() },
    { id: 't4', branch_id: '1', title: 'Add protected routes', description: 'Implement route guards for authenticated pages', status: 'todo', priority: 'medium', assigned_to: null, created_by: 'demo-user', position: 3, due_date: new Date(Date.now() + 86400000 * 5).toISOString(), created_at: new Date(Date.now() - 86400000 * 1).toISOString(), updated_at: new Date().toISOString() },
  ],
  '2': [
    { id: 't5', branch_id: '2', title: 'Design dashboard layout', description: 'Create wireframes and component hierarchy', status: 'done', priority: 'high', assigned_to: null, created_by: 'demo-user', position: 0, due_date: null, created_at: new Date(Date.now() - 86400000 * 6).toISOString(), updated_at: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: 't6', branch_id: '2', title: 'Build branch overview cards', description: 'Show summary cards for each active branch', status: 'in_progress', priority: 'high', assigned_to: null, created_by: 'demo-user', position: 1, due_date: new Date(Date.now() + 86400000 * 1).toISOString(), created_at: new Date(Date.now() - 86400000 * 3).toISOString(), updated_at: new Date().toISOString() },
    { id: 't7', branch_id: '2', title: 'Add activity feed', description: 'Show recent actions across branches', status: 'todo', priority: 'medium', assigned_to: null, created_by: 'demo-user', position: 2, due_date: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), updated_at: new Date().toISOString() },
    { id: 't8', branch_id: '2', title: 'Add search functionality', description: 'Global search across branches and tasks', status: 'todo', priority: 'low', assigned_to: null, created_by: 'demo-user', position: 3, due_date: null, created_at: new Date(Date.now() - 86400000 * 1).toISOString(), updated_at: new Date().toISOString() },
    { id: 't9', branch_id: '2', title: 'Create stats widgets', description: 'Show metrics like tasks completed, active branches', status: 'todo', priority: 'medium', assigned_to: null, created_by: 'demo-user', position: 4, due_date: null, created_at: new Date(Date.now() - 86400000 * 1).toISOString(), updated_at: new Date().toISOString() },
    { id: 't10', branch_id: '2', title: 'Add keyboard shortcuts', description: 'Navigate dashboard with keyboard', status: 'todo', priority: 'low', assigned_to: null, created_by: 'demo-user', position: 5, due_date: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ],
  '3': [
    { id: 't11', branch_id: '3', title: 'Fix sidebar z-index', description: 'Sidebar overlaps modal on mobile', status: 'in_progress', priority: 'high', assigned_to: null, created_by: 'demo-user', position: 0, due_date: new Date(Date.now() + 86400000).toISOString(), created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date().toISOString() },
    { id: 't12', branch_id: '3', title: 'Add hamburger menu', description: 'Add toggle button for mobile sidebar', status: 'todo', priority: 'medium', assigned_to: null, created_by: 'demo-user', position: 1, due_date: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ],
  '4': [
    { id: 't13', branch_id: '4', title: 'Add CSS variables for themes', description: 'Define color tokens as CSS custom properties', status: 'done', priority: 'high', assigned_to: null, created_by: 'demo-user', position: 0, due_date: null, created_at: new Date(Date.now() - 86400000 * 10).toISOString(), updated_at: new Date(Date.now() - 86400000 * 8).toISOString() },
    { id: 't14', branch_id: '4', title: 'Create theme toggle', description: 'Build toggle component with persistence', status: 'done', priority: 'medium', assigned_to: null, created_by: 'demo-user', position: 1, due_date: null, created_at: new Date(Date.now() - 86400000 * 9).toISOString(), updated_at: new Date(Date.now() - 86400000 * 7).toISOString() },
    { id: 't15', branch_id: '4', title: 'Test all components in dark mode', description: 'Verify all components render correctly', status: 'done', priority: 'low', assigned_to: null, created_by: 'demo-user', position: 2, due_date: null, created_at: new Date(Date.now() - 86400000 * 8).toISOString(), updated_at: new Date(Date.now() - 86400000 * 7).toISOString() },
  ],
};

export function useTasks(branchId: string) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    if (!branchId) return;
    setLoading(true);
    setError(null);

    if (!isSupabaseConfigured) {
      setTasks(demoTasks[branchId] || []);
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from('tasks')
      .select('*, assignee:profiles!tasks_assigned_to_fkey(*), creator:profiles!tasks_created_by_fkey(*)')
      .eq('branch_id', branchId)
      .order('position', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setTasks((data as Task[]) || []);
    }
    setLoading(false);
  }, [branchId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (title: string, description: string, priority: 'low' | 'medium' | 'high' = 'medium') => {
    if (!isSupabaseConfigured) {
      const newTask: Task = {
        id: crypto.randomUUID(),
        branch_id: branchId,
        title,
        description,
        status: 'todo',
        priority,
        assigned_to: null,
        created_by: 'demo-user',
        position: tasks.length,
        due_date: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setTasks((prev) => [...prev, newTask]);
      return { data: newTask, error: null };
    }

    if (!user) return { data: null, error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        branch_id: branchId,
        title,
        description,
        created_by: user.id,
        position: tasks.length,
      })
      .select('*, assignee:profiles!tasks_assigned_to_fkey(*), creator:profiles!tasks_created_by_fkey(*)')
      .single();

    if (data) {
      setTasks((prev) => [...prev, data as Task]);
    }

    return { data: data as Task | null, error: error?.message || null };
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    if (!isSupabaseConfigured) {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updates, updated_at: new Date().toISOString() } : t))
      );
      return { error: null };
    }

    const { error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId);

    if (!error) {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
      );
    }

    return { error: error?.message || null };
  };

  const deleteTask = async (taskId: string) => {
    if (!isSupabaseConfigured) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      return { error: null };
    }

    const { error } = await supabase.from('tasks').delete().eq('id', taskId);

    if (!error) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }

    return { error: error?.message || null };
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    return updateTask(taskId, { status });
  };

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    refetch: fetchTasks,
  };
}
