import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ReactNode } from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title: string;
  children?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; iconColor: string; Icon: typeof Info }
> = {
  info: {
    container:
      'bg-[var(--status-info-bg)] border-[var(--status-info-border)] text-[var(--status-info-fg)]',
    iconColor: 'text-[var(--status-info-fg)]',
    Icon: Info,
  },
  success: {
    container:
      'bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-fg)]',
    iconColor: 'text-[var(--status-success-fg)]',
    Icon: CheckCircle2,
  },
  warning: {
    container:
      'bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-fg)]',
    iconColor: 'text-[var(--status-warning-fg)]',
    Icon: AlertTriangle,
  },
  error: {
    container:
      'bg-[var(--status-error-bg)] border-[var(--status-error-border)] text-[var(--status-error-fg)]',
    iconColor: 'text-[var(--status-error-fg)]',
    Icon: AlertCircle,
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  onDismiss,
  dismissLabel = 'Dismiss',
  className = '',
}: AlertProps) {
  const { container, iconColor, Icon } = ALERT_STYLES[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-[var(--radius-md)] border p-4 ${container} ${className}`}
    >
      <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug">{title}</p>
        {children && (
          <div className="mt-1 text-sm leading-relaxed opacity-90">{children}</div>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="shrink-0 rounded-[var(--radius-xs)] p-1 opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
