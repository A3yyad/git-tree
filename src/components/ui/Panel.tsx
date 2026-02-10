import type { ReactNode } from 'react';

type PanelPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';

interface PanelProps {
  children: ReactNode;
  className?: string;
  padding?: PanelPadding;
}

const paddingMap: Record<PanelPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
  xl: 'p-8',
};

/**
 * Panel - A surface container with consistent border, radius, and background.
 * Use for cards, sections, and content groupings.
 * 
 * Spacing Guidelines:
 * - sm (16px): Compact content, list items
 * - md (20px): Default card content
 * - lg (24px): Standard sections
 * - xl (32px): Major content blocks, modals
 */
export function Panel({ children, className = '', padding = 'lg' }: PanelProps) {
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
