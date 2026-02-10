import type { ValidationResult } from './branchValidation';

/**
 * Validate a task title.
 */
export function validateTaskTitle(title: string): ValidationResult {
  if (!title || title.trim().length === 0) {
    return { valid: false, error: 'Task title is required' };
  }

  const trimmed = title.trim();

  if (trimmed.length < 2) {
    return { valid: false, error: 'Task title must be at least 2 characters' };
  }

  if (trimmed.length > 200) {
    return { valid: false, error: 'Task title must be less than 200 characters' };
  }

  return { valid: true };
}

/**
 * Validate a task description.
 */
export function validateTaskDescription(description: string): ValidationResult {
  if (description && description.length > 2000) {
    return { valid: false, error: 'Description must be less than 2000 characters' };
  }

  return { valid: true };
}

/**
 * Validate a due date.
 */
export function validateDueDate(dateStr: string | null, allowPast: boolean = false): ValidationResult {
  if (!dateStr) {
    return { valid: true }; // Due date is optional
  }

  const date = new Date(dateStr);
  
  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Invalid date format' };
  }

  if (!allowPast && date < new Date()) {
    return { valid: false, error: 'Due date cannot be in the past' };
  }

  return { valid: true };
}
