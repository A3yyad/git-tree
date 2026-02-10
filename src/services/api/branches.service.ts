import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { Branch } from '@/types/database';

// Demo data for when Supabase is not configured
const demoBranches: Branch[] = [
  {
    id: '1',
    name: 'feature/user-auth',
    description: 'Implement user authentication with Supabase',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    task_count: 5,
  },
  {
    id: '2',
    name: 'fix/login-redirect',
    description: 'Fix redirect issue after login',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    task_count: 2,
  },
  {
    id: '3',
    name: 'feature/dashboard-charts',
    description: 'Add charts to the dashboard page',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    task_count: 4,
  },
  {
    id: '4',
    name: 'release/v1.0.0',
    description: 'Initial release candidate',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    task_count: 8,
  },
  {
    id: '5',
    name: 'dev',
    description: 'Development branch for integration',
    status: 'active',
    created_by: 'demo-user',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    task_count: 3,
  },
];

export interface ServiceResponse<T> {
  data: T | null;
  error: Error | null;
}

export const branchesService = {
  /**
   * Get all branches for the current user.
   */
  async getAll(): Promise<ServiceResponse<Branch[]>> {
    if (!isSupabaseConfigured) {
      return { data: [...demoBranches], error: null };
    }

    try {
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get a single branch by ID.
   */
  async getById(id: string): Promise<ServiceResponse<Branch>> {
    if (!isSupabaseConfigured) {
      const branch = demoBranches.find((b) => b.id === id);
      return { data: branch || null, error: branch ? null : new Error('Branch not found') };
    }

    try {
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Create a new branch.
   */
  async create(branch: Pick<Branch, 'name' | 'description'>): Promise<ServiceResponse<Branch>> {
    if (!isSupabaseConfigured) {
      const newBranch: Branch = {
        id: crypto.randomUUID(),
        name: branch.name,
        description: branch.description,
        status: 'active',
        created_by: 'demo-user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        task_count: 0,
      };
      demoBranches.unshift(newBranch);
      return { data: newBranch, error: null };
    }

    try {
      const { data, error } = await supabase
        .from('branches')
        .insert([
          {
            name: branch.name,
            description: branch.description,
            status: 'active',
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Update an existing branch.
   */
  async update(
    id: string,
    updates: Partial<Pick<Branch, 'name' | 'description' | 'status'>>
  ): Promise<ServiceResponse<Branch>> {
    if (!isSupabaseConfigured) {
      const index = demoBranches.findIndex((b) => b.id === id);
      if (index === -1) {
        return { data: null, error: new Error('Branch not found') };
      }
      demoBranches[index] = {
        ...demoBranches[index],
        ...updates,
        updated_at: new Date().toISOString(),
      };
      return { data: demoBranches[index], error: null };
    }

    try {
      const { data, error } = await supabase
        .from('branches')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Delete a branch.
   */
  async delete(id: string): Promise<ServiceResponse<null>> {
    if (!isSupabaseConfigured) {
      const index = demoBranches.findIndex((b) => b.id === id);
      if (index === -1) {
        return { data: null, error: new Error('Branch not found') };
      }
      demoBranches.splice(index, 1);
      return { data: null, error: null };
    }

    try {
      const { error } = await supabase.from('branches').delete().eq('id', id);

      if (error) throw error;
      return { data: null, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Archive a branch.
   */
  async archive(id: string): Promise<ServiceResponse<Branch>> {
    return this.update(id, { status: 'archived' });
  },

  /**
   * Restore an archived branch.
   */
  async restore(id: string): Promise<ServiceResponse<Branch>> {
    return this.update(id, { status: 'active' });
  },
};
