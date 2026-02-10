import type { Branch, Task } from '@/types/database';

export type SortDirection = 'asc' | 'desc';

/**
 * Sort branches by various fields.
 */
export function sortBranches(
  branches: Branch[],
  field: 'name' | 'created_at' | 'updated_at' | 'status' = 'created_at',
  direction: SortDirection = 'desc'
): Branch[] {
  const sorted = [...branches].sort((a, b) => {
    let comparison = 0;

    switch (field) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'created_at':
      case 'updated_at':
        comparison = new Date(a[field]).getTime() - new Date(b[field]).getTime();
        break;
    }

    return direction === 'asc' ? comparison : -comparison;
  });

  return sorted;
}

/**
 * Sort tasks by various fields.
 */
export function sortTasks(
  tasks: Task[],
  field: 'title' | 'created_at' | 'updated_at' | 'priority' | 'status' | 'due_date' | 'position' = 'position',
  direction: SortDirection = 'asc'
): Task[] {
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const statusOrder = { todo: 0, in_progress: 1, done: 2 };

  const sorted = [...tasks].sort((a, b) => {
    let comparison = 0;

    switch (field) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'priority':
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      case 'status':
        comparison = statusOrder[a.status] - statusOrder[b.status];
        break;
      case 'position':
        comparison = a.position - b.position;
        break;
      case 'due_date':
        if (!a.due_date && !b.due_date) comparison = 0;
        else if (!a.due_date) comparison = 1;
        else if (!b.due_date) comparison = -1;
        else comparison = new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
        break;
      case 'created_at':
      case 'updated_at':
        comparison = new Date(a[field]).getTime() - new Date(b[field]).getTime();
        break;
    }

    return direction === 'asc' ? comparison : -comparison;
  });

  return sorted;
}

/**
 * Group tasks by status.
 */
export function groupTasksByStatus(tasks: Task[]): Record<Task['status'], Task[]> {
  return {
    todo: tasks.filter((t) => t.status === 'todo'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    done: tasks.filter((t) => t.status === 'done'),
  };
}

/**
 * Group tasks by priority.
 */
export function groupTasksByPriority(tasks: Task[]): Record<Task['priority'], Task[]> {
  return {
    high: tasks.filter((t) => t.priority === 'high'),
    medium: tasks.filter((t) => t.priority === 'medium'),
    low: tasks.filter((t) => t.priority === 'low'),
  };
}
