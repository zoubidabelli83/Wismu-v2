import { useId, useState, type ReactNode } from 'react';

export interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'end';
  className?: string;
}

const POSITION_CLASSES: Record<NonNullable<TooltipProps['position']>, string> = {
  top: 'bottom-full start-1/2 -translate-x-1/2 rtl:translate-x-1/2 mb-2',
  bottom: 'top-full start-1/2 -translate-x-1/2 rtl:translate-x-1/2 mt-2',
  end: 'top-1/2 -translate-y-1/2 start-full ms-2.5',
};

export function Tooltip({
  content,
  children,
  position = 'top',
  className = '',
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      aria-describedby={visible ? tooltipId : undefined}
    >
      {children}
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute z-50 w-max max-w-xs rounded-[var(--radius-sm)] bg-[var(--wismu-navy-950)] dark:bg-[#e7edf5] px-2.5 py-1.5 text-xs font-medium text-white dark:text-[var(--wismu-navy-950)] shadow-[var(--shadow-md)] leading-snug ${POSITION_CLASSES[position]}`}
        >
          {content}
        </span>
      )}
    </span>
  );
}
