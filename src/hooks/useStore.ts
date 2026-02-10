/**
 * Centralized store for GitTree application state.
 * Provides optimistic updates, caching, and cross-component synchronization.
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Branch, Task, TaskStatus } from '@/types/database';

/* ────────────────────────────────────────────────────────────────────────────
 * Store Types
 * ────────────────────────────────────────────────────────────────────────── */

interface StoreState {
  // Data
  branches: Branch[];
  tasks: Record<string, Task[]>; // Keyed by branch_id
  
  // Loading states
  branchesLoading: boolean;
  tasksLoading: Record<string, boolean>;
  
  // Errors
  branchesError: string | null;
  tasksError: Record<string, string | null>;
  
  // UI state
  selectedBranchId: string | null;
  selectedTaskId: string | null;
  sidebarCollapsed: boolean;
  
  // Stats (derived but cached)
  stats: {
    totalBranches: number;
    activeBranches: number;
    totalTasks: number;
    todoTasks: number;
    inProgressTasks: number;
    doneTasks: number;
    completionRate: number;
  };
}

interface StoreActions {
  // Branch actions
  setBranches: (branches: Branch[]) => void;
  addBranch: (branch: Branch) => void;
  updateBranch: (id: string, updates: Partial<Branch>) => void;
  removeBranch: (id: string) => void;
  
  // Task actions
  setTasks: (branchId: string, tasks: Task[]) => void;
  addTask: (branchId: string, task: Task) => void;
  updateTask: (branchId: string, taskId: string, updates: Partial<Task>) => void;
  removeTask: (branchId: string, taskId: string) => void;
  moveTask: (branchId: string, taskId: string, newStatus: TaskStatus) => void;
  
  // Loading actions
  setBranchesLoading: (loading: boolean) => void;
  setTasksLoading: (branchId: string, loading: boolean) => void;
  
  // Error actions
  setBranchesError: (error: string | null) => void;
  setTasksError: (branchId: string, error: string | null) => void;
  
  // UI actions
  selectBranch: (id: string | null) => void;
  selectTask: (id: string | null) => void;
  toggleSidebar: () => void;
  
  // Computed
  recalculateStats: () => void;
  
  // Reset
  reset: () => void;
}

type Store = StoreState & StoreActions;

/* ────────────────────────────────────────────────────────────────────────────
 * Initial State
 * ────────────────────────────────────────────────────────────────────────── */

const initialState: StoreState = {
  branches: [],
  tasks: {},
  branchesLoading: false,
  tasksLoading: {},
  branchesError: null,
  tasksError: {},
  selectedBranchId: null,
  selectedTaskId: null,
  sidebarCollapsed: false,
  stats: {
    totalBranches: 0,
    activeBranches: 0,
    totalTasks: 0,
    todoTasks: 0,
    inProgressTasks: 0,
    doneTasks: 0,
    completionRate: 0,
  },
};

/* ────────────────────────────────────────────────────────────────────────────
 * Store Implementation
 * ────────────────────────────────────────────────────────────────────────── */

export const useStore = create<Store>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,

    // Branch actions
    setBranches: (branches) => {
      set({ branches });
      get().recalculateStats();
    },

    addBranch: (branch) => {
      set((state) => ({ branches: [branch, ...state.branches] }));
      get().recalculateStats();
    },

    updateBranch: (id, updates) => {
      set((state) => ({
        branches: state.branches.map((b) =>
          b.id === id ? { ...b, ...updates, updated_at: new Date().toISOString() } : b
        ),
      }));
      get().recalculateStats();
    },

    removeBranch: (id) => {
      set((state) => ({
        branches: state.branches.filter((b) => b.id !== id),
        tasks: Object.fromEntries(
          Object.entries(state.tasks).filter(([key]) => key !== id)
        ),
      }));
      get().recalculateStats();
    },

    // Task actions
    setTasks: (branchId, tasks) => {
      set((state) => ({
        tasks: { ...state.tasks, [branchId]: tasks },
      }));
      get().recalculateStats();
    },

    addTask: (branchId, task) => {
      set((state) => ({
        tasks: {
          ...state.tasks,
          [branchId]: [...(state.tasks[branchId] || []), task],
        },
      }));
      get().recalculateStats();
    },

    updateTask: (branchId, taskId, updates) => {
      set((state) => ({
        tasks: {
          ...state.tasks,
          [branchId]: (state.tasks[branchId] || []).map((t) =>
            t.id === taskId ? { ...t, ...updates, updated_at: new Date().toISOString() } : t
          ),
        },
      }));
      get().recalculateStats();
    },

    removeTask: (branchId, taskId) => {
      set((state) => ({
        tasks: {
          ...state.tasks,
          [branchId]: (state.tasks[branchId] || []).filter((t) => t.id !== taskId),
        },
      }));
      get().recalculateStats();
    },

    moveTask: (branchId, taskId, newStatus) => {
      get().updateTask(branchId, taskId, { status: newStatus });
    },

    // Loading actions
    setBranchesLoading: (loading) => set({ branchesLoading: loading }),
    setTasksLoading: (branchId, loading) =>
      set((state) => ({
        tasksLoading: { ...state.tasksLoading, [branchId]: loading },
      })),

    // Error actions
    setBranchesError: (error) => set({ branchesError: error }),
    setTasksError: (branchId, error) =>
      set((state) => ({
        tasksError: { ...state.tasksError, [branchId]: error },
      })),

    // UI actions
    selectBranch: (id) => set({ selectedBranchId: id }),
    selectTask: (id) => set({ selectedTaskId: id }),
    toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

    // Computed stats
    recalculateStats: () => {
      const { branches, tasks } = get();
      const allTasks = Object.values(tasks).flat();

      const todoTasks = allTasks.filter((t) => t.status === 'todo').length;
      const inProgressTasks = allTasks.filter((t) => t.status === 'in_progress').length;
      const doneTasks = allTasks.filter((t) => t.status === 'done').length;
      const totalTasks = allTasks.length;

      set({
        stats: {
          totalBranches: branches.length,
          activeBranches: branches.filter((b) => b.status === 'active').length,
          totalTasks,
          todoTasks,
          inProgressTasks,
          doneTasks,
          completionRate: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
        },
      });
    },

    // Reset
    reset: () => set(initialState),
  }))
);

/* ────────────────────────────────────────────────────────────────────────────
 * Selectors (for memoization)
 * ────────────────────────────────────────────────────────────────────────── */

export const selectBranches = (state: Store) => state.branches;
export const selectActiveBranches = (state: Store) =>
  state.branches.filter((b) => b.status === 'active');
export const selectArchivedBranches = (state: Store) =>
  state.branches.filter((b) => b.status === 'archived');
export const selectBranchById = (id: string) => (state: Store) =>
  state.branches.find((b) => b.id === id);
export const selectTasksByBranch = (branchId: string) => (state: Store) =>
  state.tasks[branchId] || [];
export const selectAllTasks = (state: Store) => Object.values(state.tasks).flat();
export const selectStats = (state: Store) => state.stats;
export const selectRecentTasks = (limit = 10) => (state: Store) =>
  Object.values(state.tasks)
    .flat()
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, limit);

/* ────────────────────────────────────────────────────────────────────────────
 * Convenience Hooks
 * ────────────────────────────────────────────────────────────────────────── */

export function useStats() {
  return useStore(selectStats);
}

export function useAllTasks() {
  return useStore(selectAllTasks);
}

export function useBranchTasks(branchId: string) {
  return useStore(selectTasksByBranch(branchId));
}
