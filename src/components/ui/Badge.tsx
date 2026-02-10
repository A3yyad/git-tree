import type { ReactNode, CSSProperties } from 'react';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

const variants: Record<BadgeVariant, string> = {
  default: 'bg-[var(--gh-canvas-inset)] text-[var(--gh-fg-muted)] border-[var(--gh-border-muted)]',
  success: 'bg-[var(--gh-success-subtle)] text-[var(--gh-success)] border-transparent',
  warning: 'bg-[var(--gh-warning-subtle)] text-[var(--gh-warning)] border-transparent',
  danger:  'bg-[var(--gh-danger-subtle)] text-[var(--gh-danger)] border-transparent',
  info:    'bg-[var(--gh-accent-subtle)] text-[var(--gh-accent)] border-transparent',
  accent:  'bg-[var(--gh-accent)] text-white border-transparent',
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Badge({ children, variant = 'default', dot, className = '', style }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-full px-2 py-0.5
        text-[11px] font-semibold leading-tight whitespace-nowrap border
        ${variants[variant]} ${className}
      `}
      style={style}
    >
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      )}
      {children}
    </span>
  );
}
