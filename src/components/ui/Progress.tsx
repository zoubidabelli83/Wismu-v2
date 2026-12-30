export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  tone?: 'navy' | 'teal' | 'gold';
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  navy: 'bg-[var(--wismu-navy-800)] dark:bg-[var(--wismu-navy-100)]',
  teal: 'bg-[var(--brand-secondary)]',
  gold: 'bg-[var(--brand-accent)]',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  tone = 'teal',
  className = '',
}: ProgressBarProps) {
  const safeMax = max <= 0 ? 100 : max;
  const clamped = Math.max(0, Math.min(value, safeMax));
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-3 text-xs">
          {label && <span className="font-medium text-[var(--text-secondary)]">{label}</span>}
          {showValue && (
            <span className="font-mono tabular-nums text-[var(--text-muted)]">{percent}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-[var(--ease-wismu)] ${TONE_CLASSES[tone]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function ProgressRing({ value, size = 56, strokeWidth = 4, label }: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(value, 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 shrink-0"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--brand-secondary)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col">
        <span className="text-sm font-semibold font-mono tabular-nums text-[var(--text-primary)]">
          {Math.round(clamped)}%
        </span>
        {label && <span className="text-xs text-[var(--text-muted)]">{label}</span>}
      </div>
    </div>
  );
}
