/**
 * Application-wide constants.
 */

// Spacing scale (8px base unit)
export const SPACING = {
  0: '0',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
} as const;

// Status colors
export const STATUS_COLORS = {
  todo: {
    bg: 'bg-[var(--gh-canvas-inset)]',
    text: 'text-[var(--gh-fg-muted)]',
    dot: 'bg-gray-400',
  },
  in_progress: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  done: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-500',
    dot: 'bg-emerald-500',
  },
} as const;

// Priority colors
export const PRIORITY_COLORS = {
  low: {
    bg: 'bg-[var(--gh-canvas-inset)]',
    text: 'text-[var(--gh-fg-muted)]',
  },
  medium: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
  },
  high: {
    bg: 'bg-red-500/10',
    text: 'text-red-600 dark:text-red-400',
  },
} as const;

// Branch type colors
export const BRANCH_COLORS = {
  main: 'var(--node-main)',
  dev: 'var(--node-dev)',
  feature: 'var(--node-feature)',
  fix: 'var(--node-fix)',
  release: 'var(--node-release)',
  archived: 'var(--node-archived)',
  other: 'var(--gh-fg-muted)',
} as const;

// Animation presets
export const ANIMATIONS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  },
  slideRight: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
} as const;

// Spring physics for Framer Motion
export const SPRING_CONFIG = {
  default: { type: 'spring', damping: 25, stiffness: 300 },
  gentle: { type: 'spring', damping: 30, stiffness: 200 },
  bouncy: { type: 'spring', damping: 15, stiffness: 400 },
  stiff: { type: 'spring', damping: 40, stiffness: 500 },
} as const;

// Transition durations
export const TRANSITIONS = {
  fast: { duration: 0.15, ease: 'easeOut' },
  normal: { duration: 0.2, ease: 'easeOut' },
  slow: { duration: 0.3, ease: 'easeOut' },
} as const;

// Keyboard shortcuts
export const KEYBOARD_SHORTCUTS = {
  commandPalette: ['Meta+k', 'Control+k'],
  newBranch: ['Meta+n', 'Control+n'],
  newTask: ['Meta+t', 'Control+t'],
  search: ['Meta+/', 'Control+/'],
  toggleTheme: ['Meta+Shift+t', 'Control+Shift+t'],
} as const;

// Default values
export const DEFAULTS = {
  branchStatus: 'active' as const,
  taskStatus: 'todo' as const,
  taskPriority: 'medium' as const,
  pageSize: 20,
  toastDuration: 3000,
} as const;
