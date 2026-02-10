import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';

/* ——— Text Input ——— */
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, icon, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s/g, '-');
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-[var(--gh-fg-muted)]">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gh-fg-subtle)]">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`
              w-full h-10 rounded-xl
              border bg-[var(--gh-canvas)]
              text-sm text-[var(--gh-fg-default)]
              placeholder:text-[var(--gh-fg-subtle)]
              transition-all
              focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)] focus:border-transparent
              ${icon ? 'pl-9 pr-3' : 'px-3'}
              ${error
                ? 'border-[var(--gh-danger)] focus:ring-[var(--gh-danger)]'
                : 'border-[var(--gh-border-default)]'
              }
              ${className}
            `}
            {...props}
          />
        </div>
        {hint && !error && <p className="text-xs text-[var(--gh-fg-subtle)]">{hint}</p>}
        {error && <p className="text-xs text-[var(--gh-danger)]">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

/* ——— Textarea ——— */
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s/g, '-');
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-[var(--gh-fg-muted)]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={`
            w-full rounded-xl
            border bg-[var(--gh-canvas)] px-3 py-2.5
            text-sm text-[var(--gh-fg-default)] leading-relaxed
            placeholder:text-[var(--gh-fg-subtle)]
            transition-all resize-none
            focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)] focus:border-transparent
            ${error
              ? 'border-[var(--gh-danger)] focus:ring-[var(--gh-danger)]'
              : 'border-[var(--gh-border-default)]'
            }
            ${className}
          `}
          {...props}
        />
        {hint && !error && <p className="text-xs text-[var(--gh-fg-subtle)]">{hint}</p>}
        {error && <p className="text-xs text-[var(--gh-danger)]">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';
