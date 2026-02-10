/**
 * Validation rules for branch names.
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate a branch name according to Git naming conventions.
 */
export function validateBranchName(name: string): ValidationResult {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Branch name is required' };
  }

  const trimmed = name.trim();

  if (trimmed.length < 2) {
    return { valid: false, error: 'Branch name must be at least 2 characters' };
  }

  if (trimmed.length > 100) {
    return { valid: false, error: 'Branch name must be less than 100 characters' };
  }

  // Git branch naming rules
  if (trimmed.startsWith('-') || trimmed.endsWith('-')) {
    return { valid: false, error: 'Branch name cannot start or end with a hyphen' };
  }

  if (trimmed.includes('..')) {
    return { valid: false, error: 'Branch name cannot contain consecutive dots (..)' };
  }

  if (trimmed.includes(' ')) {
    return { valid: false, error: 'Branch name cannot contain spaces' };
  }

  if (trimmed.startsWith('.') || trimmed.endsWith('.lock')) {
    return { valid: false, error: 'Invalid branch name format' };
  }

  // Only allow alphanumeric, hyphens, underscores, and forward slashes
  const validPattern = /^[a-zA-Z0-9][a-zA-Z0-9/_-]*[a-zA-Z0-9]$|^[a-zA-Z0-9]$/;
  if (!validPattern.test(trimmed)) {
    return { 
      valid: false, 
      error: 'Branch name can only contain letters, numbers, hyphens, underscores, and slashes' 
    };
  }

  return { valid: true };
}

/**
 * Suggest a branch name based on a feature description.
 */
export function suggestBranchName(description: string, prefix: string = 'feature'): string {
  if (!description) return '';

  const cleaned = description
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')  // Remove special characters
    .replace(/\s+/g, '-')          // Replace spaces with hyphens
    .replace(/-+/g, '-')           // Remove consecutive hyphens
    .replace(/^-|-$/g, '')         // Trim hyphens from ends
    .slice(0, 50);                 // Limit length

  return prefix ? `${prefix}/${cleaned}` : cleaned;
}

/**
 * Extract branch type from name.
 */
export function getBranchType(name: string): 'main' | 'dev' | 'feature' | 'fix' | 'release' | 'other' {
  const lower = name.toLowerCase();
  
  if (lower === 'main' || lower === 'master') return 'main';
  if (lower === 'dev' || lower === 'develop' || lower === 'development') return 'dev';
  if (lower.startsWith('feature/') || lower.startsWith('feat/')) return 'feature';
  if (lower.startsWith('fix/') || lower.startsWith('bugfix/') || lower.startsWith('hotfix/')) return 'fix';
  if (lower.startsWith('release/')) return 'release';
  
  return 'other';
}
