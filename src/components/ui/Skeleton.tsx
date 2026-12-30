export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`wismu-skeleton rounded-[var(--radius-sm)] ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
    >
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-4/5" />
      <div className="pt-2 flex items-center gap-2">
        <Skeleton className="h-7 w-24 rounded-[var(--radius-sm)]" />
        <Skeleton className="h-7 w-20 rounded-[var(--radius-sm)]" />
      </div>
    </div>
  );
}
