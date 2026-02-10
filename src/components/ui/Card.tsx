import { forwardRef, type ReactNode, type HTMLAttributes } from 'react';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';
export type CardVariant = 'default' | 'elevated' | 'outline' | 'ghost';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: CardPadding;
  variant?: CardVariant;
  hover?: boolean;
  interactive?: boolean;
  className?: string;
}

const paddingMap: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
};

const variantMap: Record<CardVariant, string> = {
  default: `
    bg-[var(--gh-canvas)]
    border border-[var(--gh-border-default)]
    shadow-[var(--gh-shadow-sm)]
  `,
  elevated: `
    bg-[var(--gh-canvas)]
    border border-[var(--gh-border-muted)]
    shadow-[var(--gh-shadow-md)]
  `,
  outline: `
    bg-transparent
    border border-[var(--gh-border-default)]
  `,
  ghost: `
    bg-[var(--gh-canvas-subtle)]
    border border-transparent
  `,
};

/**
 * Card - A versatile container component with consistent styling.
 * 
 * Use for:
 * - Content groupings
 * - Dashboard widgets
 * - List items
 * - Settings sections
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ 
    children, 
    padding = 'lg', 
    variant = 'default',
    hover = false, 
    interactive = false,
    className = '', 
    ...props 
  }, ref) => {
    const hoverStyles = hover || interactive
      ? `
        transition-all duration-200 ease-out
        hover:shadow-[var(--gh-shadow-lg)]
        hover:border-[var(--gh-border-emphasis)]
        hover:-translate-y-0.5
      `
      : '';

    const interactiveStyles = interactive
      ? 'cursor-pointer active:scale-[0.99] active:shadow-[var(--gh-shadow-sm)]'
      : '';

    return (
      <div
        ref={ref}
        className={`
          rounded-xl
          ${paddingMap[padding]}
          ${variantMap[variant]}
          ${hoverStyles}
          ${interactiveStyles}
          ${className}
        `}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

/**
 * CardHeader - Header section for a Card.
 */
interface CardHeaderProps {
  children: ReactNode;
  className?: string;
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * CardTitle - Title for card header.
 */
interface CardTitleProps {
  children: ReactNode;
  className?: string;
}

export function CardTitle({ children, className = '' }: CardTitleProps) {
  return (
    <h3 className={`text-lg font-semibold text-[var(--gh-fg-default)] ${className}`}>
      {children}
    </h3>
  );
}

/**
 * CardDescription - Subtitle/description for card header.
 */
interface CardDescriptionProps {
  children: ReactNode;
  className?: string;
}

export function CardDescription({ children, className = '' }: CardDescriptionProps) {
  return (
    <p className={`mt-1 text-sm text-[var(--gh-fg-muted)] ${className}`}>
      {children}
    </p>
  );
}

/**
 * CardContent - Main content area of a Card.
 */
interface CardContentProps {
  children: ReactNode;
  className?: string;
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

/**
 * CardFooter - Footer section for a Card.
 */
interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div className={`mt-4 pt-4 border-t border-[var(--gh-border-muted)] ${className}`}>
      {children}
    </div>
  );
}

export default Card;
