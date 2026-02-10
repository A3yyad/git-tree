import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { Task, TaskStatus, TaskPriority } from '@/types/database';

// Demo data for when Supabase is not configured
const demoTasks: Record<string, Task[]> = {
  '1': [
    {
      id: 't1',
      branch_id: '1',
      title: 'Set up Supabase client',
      description: 'Configure Supabase client with environment variables',
      status: 'done',
      priority: 'high',
      assigned_to: null,
      created_by: 'demo-user',
      position: 0,
      due_date: null,
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 't2',
      branch_id: '1',
      title: 'Create login form',
      description: 'Build login form with email/password fields',
      status: 'in_progress',
      priority: 'high',
      assigned_to: null,
      created_by: 'demo-user',
      position: 1,
      due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 't3',
      branch_id: '1',
      title: 'Implement signup flow',
      description: 'Create signup page with validation',
      status: 'todo',
      priority: 'medium',
      assigned_to: null,
      created_by: 'demo-user',
      position: 2,
      due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  '2': [
    {
      id: 't4',
      branch_id: '2',
      title: 'Debug redirect logic',
      description: 'Find and fix the redirect issue',
      status: 'in_progress',
      priority: 'high',
      assigned_to: null,
      created_by: 'demo-user',
      position: 0,
      due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  '3': [
    {
      id: 't5',
      branch_id: '3',
      title: 'Install recharts library',
      description: 'Add recharts for chart components',
      status: 'done',
      priority: 'low',
      assigned_to: null,
      created_by: 'demo-user',
      position: 0,
      due_date: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 't6',
      branch_id: '3',
      title: 'Create pie chart component',
      description: 'Build task breakdown pie chart',
      status: 'todo',
      priority: 'medium',
      assigned_to: null,
      created_by: 'demo-user',
      position: 1,
      due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
};

export interface ServiceResponse<T> {
  data: T | null;
  error: Error | null;
}

export const tasksService = {
  /**
   * Get all tasks for a branch.
   */
  async getByBranch(branchId: string): Promise<ServiceResponse<Task[]>> {
    if (!isSupabaseConfigured) {
      const tasks = demoTasks[branchId] || [];
      return { data: [...tasks], error: null };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('branch_id', branchId)
        .order('position', { ascending: true });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get all tasks across all branches.
   */
  async getAll(): Promise<ServiceResponse<Task[]>> {
    if (!isSupabaseConfigured) {
      const allTasks = Object.values(demoTasks).flat();
      return { data: allTasks, error: null };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get a single task by ID.
   */
  async getById(id: string): Promise<ServiceResponse<Task>> {
    if (!isSupabaseConfigured) {
      for (const tasks of Object.values(demoTasks)) {
        const task = tasks.find((t) => t.id === id);
        if (task) return { data: task, error: null };
      }
      return { data: null, error: new Error('Task not found') };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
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
   * Create a new task.
   */
  async create(
    branchId: string,
    task: Pick<Task, 'title' | 'description' | 'priority'>
  ): Promise<ServiceResponse<Task>> {
    if (!isSupabaseConfigured) {
      const branchTasks = demoTasks[branchId] || [];
      const newTask: Task = {
        id: crypto.randomUUID(),
        branch_id: branchId,
        title: task.title,
        description: task.description,
        status: 'todo',
        priority: task.priority,
        assigned_to: null,
        created_by: 'demo-user',
        position: branchTasks.length,
        due_date: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      if (!demoTasks[branchId]) {
        demoTasks[branchId] = [];
      }
      demoTasks[branchId].push(newTask);
      
      return { data: newTask, error: null };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([
          {
            branch_id: branchId,
            title: task.title,
            description: task.description,
            status: 'todo',
            priority: task.priority,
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
   * Update an existing task.
   */
  async update(
    id: string,
    updates: Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'due_date' | 'position'>>
  ): Promise<ServiceResponse<Task>> {
    if (!isSupabaseConfigured) {
      for (const branchId of Object.keys(demoTasks)) {
        const taskIndex = demoTasks[branchId].findIndex((t) => t.id === id);
        if (taskIndex !== -1) {
          demoTasks[branchId][taskIndex] = {
            ...demoTasks[branchId][taskIndex],
            ...updates,
            updated_at: new Date().toISOString(),
          };
          return { data: demoTasks[branchId][taskIndex], error: null };
        }
      }
      return { data: null, error: new Error('Task not found') };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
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
   * Update task status.
   */
  async updateStatus(id: string, status: TaskStatus): Promise<ServiceResponse<Task>> {
    return this.update(id, { status });
  },

  /**
   * Update task priority.
   */
  async updatePriority(id: string, priority: TaskPriority): Promise<ServiceResponse<Task>> {
    return this.update(id, { priority });
  },

  /**
   * Delete a task.
   */
  async delete(id: string): Promise<ServiceResponse<null>> {
    if (!isSupabaseConfigured) {
      for (const branchId of Object.keys(demoTasks)) {
        const taskIndex = demoTasks[branchId].findIndex((t) => t.id === id);
        if (taskIndex !== -1) {
          demoTasks[branchId].splice(taskIndex, 1);
          return { data: null, error: null };
        }
      }
      return { data: null, error: new Error('Task not found') };
    }

    try {
      const { error } = await supabase.from('tasks').delete().eq('id', id);

      if (error) throw error;
      return { data: null, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  /**
   * Move a task to a different position.
   */
  async reorder(branchId: string, taskId: string, newPosition: number): Promise<ServiceResponse<null>> {
    if (!isSupabaseConfigured) {
      const tasks = demoTasks[branchId];
      if (!tasks) return { data: null, error: new Error('Branch not found') };
      
      const taskIndex = tasks.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) return { data: null, error: new Error('Task not found') };
      
      const [task] = tasks.splice(taskIndex, 1);
      tasks.splice(newPosition, 0, task);
      
      // Update positions
      tasks.forEach((t, i) => {
        t.position = i;
      });
      
      return { data: null, error: null };
    }

    // For Supabase, we would need to update multiple positions
    // This is a simplified implementation
    try {
      await supabase
        .from('tasks')
        .update({ position: newPosition, updated_at: new Date().toISOString() })
        .eq('id', taskId);

      return { data: null, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },
};
