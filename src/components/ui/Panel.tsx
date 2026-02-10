import type { ReactNode } from 'react';

interface PanelProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingMap = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
};

/**
 * Panel - A surface container with consistent border, radius, and background.
 * Use for cards, sections, and content groupings.
 */
export function Panel({ children, className = '', padding = 'md' }: PanelProps) {
  return (
    <div
      className={`
        rounded-xl border border-[var(--gh-border-default)]
        bg-[var(--gh-canvas-subtle)]
        ${paddingMap[padding]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface PanelHeaderProps {
  children: ReactNode;
  className?: string;
}

/**
 * PanelHeader - Title section for a Panel.
 */
export function PanelHeader({ children, className = '' }: PanelHeaderProps) {
  return (
    <div className={`mb-3 ${className}`}>
      {children}
    </div>
  );
}

interface SectionTitleProps {
  children: ReactNode;
  className?: string;
}

/**
 * SectionTitle - Uppercase label for sections.
 */
export function SectionTitle({ children, className = '' }: SectionTitleProps) {
  return (
    <h4
      className={`
        text-[11px] font-semibold uppercase tracking-wider
        text-[var(--gh-fg-subtle)]
        ${className}
      `}
    >
      {children}
    </h4>
  );
}

interface DividerProps {
  className?: string;
}

/**
 * Divider - Horizontal separator line.
 */
export function Divider({ className = '' }: DividerProps) {
  return (
    <div className={`h-px bg-[var(--gh-border-muted)] ${className}`} />
  );
}
