import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helperText, error, startIcon, endIcon, id, dir = 'auto', className = '', ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {startIcon && (
          <span className="pointer-events-none absolute start-3 text-[var(--text-muted)] inline-flex items-center">
            {startIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          dir={dir}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`h-10 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/25 focus:border-[var(--focus-ring)] disabled:opacity-60 disabled:cursor-not-allowed ${
            startIcon ? 'ps-9' : 'ps-3.5'
          } ${endIcon ? 'pe-9' : 'pe-3.5'} ${
            error
              ? 'border-[var(--status-error-fg)]'
              : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
          } ${className}`}
          {...rest}
        />
        {endIcon && (
          <span className="absolute end-3 text-[var(--text-muted)] inline-flex items-center">
            {endIcon}
          </span>
        )}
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
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, helperText, error, id, rows = 4, dir = 'auto', className = '', ...rest },
  ref,
) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const helperId = `${textareaId}-helper`;
  const errorId = `${textareaId}-error`;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        dir={dir}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] leading-relaxed transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/25 focus:border-[var(--focus-ring)] disabled:opacity-60 disabled:cursor-not-allowed ${
          error
            ? 'border-[var(--status-error-fg)]'
            : 'border-[var(--border-default)] hover:border-[var(--border-strong)]'
        } ${className}`}
        {...rest}
      />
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
});
