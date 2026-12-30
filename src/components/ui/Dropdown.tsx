import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface DropdownProps {
  trigger: (props: { isOpen: boolean; toggle: () => void }) => ReactNode;
  children: (props: { close: () => void }) => ReactNode;
  align?: 'start' | 'end';
  widthClass?: string;
  className?: string;
}

export function Dropdown({
  trigger,
  children,
  align = 'end',
  widthClass = 'w-60',
  className = '',
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      {trigger({
        isOpen,
        toggle: () => setIsOpen((prev) => !prev),
      })}
      {isOpen && (
        <div
          role="menu"
          className={`absolute top-full mt-2 z-50 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-lg)] py-1.5 ${widthClass} ${
            align === 'end' ? 'end-0' : 'start-0'
          }`}
        >
          {children({ close: () => setIsOpen(false) })}
        </div>
      )}
    </div>
  );
}

export interface DropdownItemProps {
  onClick: () => void;
  icon?: ReactNode;
  active?: boolean;
  danger?: boolean;
  description?: string;
  children: ReactNode;
}

export function DropdownItem({
  onClick,
  icon,
  active = false,
  danger = false,
  description,
  children,
}: DropdownItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`w-full flex items-start gap-2.5 px-3.5 py-2 text-start text-sm transition-colors duration-100 cursor-pointer ${
        danger
          ? 'text-[var(--status-error-fg)] hover:bg-[var(--status-error-bg)]'
          : active
            ? 'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] font-medium'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]'
      }`}
    >
      {icon && <span className="shrink-0 mt-0.5 inline-flex items-center">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{children}</span>
        {description && (
          <span className="block text-xs font-normal text-[var(--text-muted)] mt-0.5 leading-snug">
            {description}
          </span>
        )}
      </span>
    </button>
  );
}

export function DropdownSeparator() {
  return <div role="separator" className="my-1.5 h-px bg-[var(--border-subtle)]" />;
}
