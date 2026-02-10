import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="mb-4 text-[var(--gh-fg-subtle)]">{icon}</div>
      <h3 className="text-base font-semibold text-[var(--gh-fg-default)] mb-1">{title}</h3>
      <p className="text-sm text-[var(--gh-fg-muted)] max-w-sm mb-5">{description}</p>
      {action}
    </div>
  );
}
