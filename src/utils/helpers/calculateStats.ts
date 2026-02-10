import type { Branch, Task, TaskStatus } from '@/types/database';

export interface BranchStats {
  totalBranches: number;
  activeBranches: number;
  archivedBranches: number;
}

export interface TaskStats {
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  doneTasks: number;
  completionRate: number;
}

export interface CombinedStats extends BranchStats, TaskStats {}

/**
 * Calculate statistics for branches.
 */
export function calculateBranchStats(branches: Branch[]): BranchStats {
  const activeBranches = branches.filter((b) => b.status === 'active').length;
  const archivedBranches = branches.filter((b) => b.status === 'archived').length;

  return {
    totalBranches: branches.length,
    activeBranches,
    archivedBranches,
  };
}

/**
 * Calculate statistics for tasks.
 */
export function calculateTaskStats(tasks: Task[]): TaskStats {
  const statusCounts: Record<TaskStatus, number> = {
    todo: 0,
    in_progress: 0,
    done: 0,
  };

  tasks.forEach((task) => {
    statusCounts[task.status]++;
  });

  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 
    ? Math.round((statusCounts.done / totalTasks) * 100) 
    : 0;

  return {
    totalTasks,
    todoTasks: statusCounts.todo,
    inProgressTasks: statusCounts.in_progress,
    doneTasks: statusCounts.done,
    completionRate,
  };
}

/**
 * Calculate combined statistics for branches and tasks.
 */
export function calculateCombinedStats(
  branches: Branch[],
  tasksMap: Record<string, Task[]>
): CombinedStats {
  const allTasks = Object.values(tasksMap).flat();
  
  return {
    ...calculateBranchStats(branches),
    ...calculateTaskStats(allTasks),
  };
}

/**
 * Get task counts per branch.
 */
export function getTaskCountsPerBranch(
  branches: Branch[],
  tasksMap: Record<string, Task[]>
): Array<{ branchId: string; branchName: string; counts: Record<TaskStatus, number> }> {
  return branches.map((branch) => {
    const tasks = tasksMap[branch.id] || [];
    const counts: Record<TaskStatus, number> = { todo: 0, in_progress: 0, done: 0 };
    
    tasks.forEach((task) => {
      counts[task.status]++;
    });

    return {
      branchId: branch.id,
      branchName: branch.name,
      counts,
    };
  });
}
