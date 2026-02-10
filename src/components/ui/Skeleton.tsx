interface SkeletonProps {
  className?: string;
  rounded?: boolean;
}

export function Skeleton({ className = '', rounded }: SkeletonProps) {
  return (
    <div
      className={`
        animate-pulse bg-[var(--gh-canvas-inset)]
        ${rounded ? 'rounded-full' : 'rounded-[var(--gh-radius-sm)]'}
        ${className}
      `}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-muted)] bg-[var(--gh-canvas)] p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-4" rounded />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-5 w-14" />
        <Skeleton className="h-5 w-20" />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-[var(--gh-radius-sm)]">
          <Skeleton className="h-4 w-4" rounded />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  );
}
