import { type ButtonHTMLAttributes, forwardRef } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary: `
    bg-[var(--gh-accent)] text-white border-transparent
    hover:bg-[var(--gh-accent-emphasis)]
    active:scale-[0.98]
  `,
  secondary: `
    bg-[var(--gh-canvas-subtle)] text-[var(--gh-fg-default)]
    border-[var(--gh-border-default)]
    hover:bg-[var(--gh-canvas-inset)]
    active:scale-[0.98]
  `,
  danger: `
    bg-[var(--gh-danger)] text-white border-transparent
    hover:brightness-110
    active:scale-[0.98]
  `,
  ghost: `
    bg-transparent text-[var(--gh-fg-muted)] border-transparent
    hover:text-[var(--gh-fg-default)] hover:bg-[var(--gh-canvas-subtle)]
  `,
  outline: `
    bg-transparent text-[var(--gh-fg-default)]
    border-[var(--gh-border-default)]
    hover:bg-[var(--gh-canvas-subtle)]
    active:scale-[0.98]
  `,
};

const sizes: Record<ButtonSize, string> = {
  xs: 'h-6 px-2 text-xs gap-1 rounded-[var(--gh-radius-sm)]',
  sm: 'h-7 px-3 text-xs gap-1.5 rounded-[var(--gh-radius-sm)]',
  md: 'h-8 px-3 text-sm gap-2 rounded-[var(--gh-radius-sm)]',
  lg: 'h-10 px-4 text-sm gap-2 rounded-[var(--gh-radius-md)]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'secondary', size = 'md', loading, className = '', disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center font-medium
        border transition-all duration-150 cursor-pointer select-none
        focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--gh-accent)]
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
      {children}
    </button>
  )
);

Button.displayName = 'Button';
