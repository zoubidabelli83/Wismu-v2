import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  helperText?: string;
  error?: string;
  showLabel: string;
  hideLabel: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    { label, helperText, error, showLabel, hideLabel, id, className = '', ...rest },
    ref,
  ) {
    const [visible, setVisible] = useState(false);
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={inputId}
            type={visible ? 'text' : 'password'}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={`h-10 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] ps-3.5 pe-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/25 focus:border-[var(--focus-ring)] disabled:opacity-60 disabled:cursor-not-allowed ${
              error
                ? 'border-[var(--status-error-fg)]'
                : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
            } ${className}`}
            {...rest}
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? hideLabel : showLabel}
            aria-pressed={visible}
            className="absolute end-1.5 inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {error ? (
          <p id={errorId} className="text-xs font-medium text-[var(--status-error-fg)]">
            {error}
          </p>
        ) : (
          helperText && (
            <p id={helperId} className="text-xs text-[var(--text-muted)]">
              {helperText}
            </p>
          )
        )}
      </div>
    );
  },
);
