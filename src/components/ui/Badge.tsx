import type { ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'navy' | 'teal' | 'gold' | 'info' | 'success' | 'warning' | 'error';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  icon?: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  navy:
    'bg-[var(--wismu-navy-50)] text-[var(--wismu-navy-800)] border-[var(--wismu-navy-100)] dark:bg-[var(--wismu-navy-800)]/60 dark:text-[var(--wismu-navy-100)] dark:border-[var(--wismu-navy-700)]',
  teal:
    'bg-[var(--wismu-teal-50)] text-[var(--wismu-teal-800)] border-[var(--wismu-teal-100)] dark:bg-[var(--wismu-teal-900)]/60 dark:text-[#99e1e6] dark:border-[var(--wismu-teal-800)]',
  gold:
    'bg-[var(--brand-accent-soft)] text-[var(--wismu-gold-800)] border-[var(--wismu-gold-100)] dark:text-[#ebd093] dark:border-[#59441e]',
  info:
    'bg-[var(--status-info-bg)] text-[var(--status-info-fg)] border-[var(--status-info-border)]',
  success:
    'bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border-[var(--status-success-border)]',
  warning:
    'bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border-[var(--status-warning-border)]',
  error:
    'bg-[var(--status-error-bg)] text-[var(--status-error-fg)] border-[var(--status-error-border)]',
};

export function Badge({ children, variant = 'neutral', icon, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2 py-0.5 text-xs font-medium whitespace-nowrap leading-5 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {icon && <span className="shrink-0 inline-flex items-center">{icon}</span>}
      {children}
    </span>
  );
}
