interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

/**
 * Geometric institutional WISMU emblem representing the three connected pillars
 * (Structure, Creation, Development) with a restrained gold keystone accent.
 */
export function BrandMark({ compact = false, className = '' }: BrandMarkProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          className="fill-[var(--wismu-navy-900)] dark:fill-[var(--wismu-navy-800)]"
        />
        <rect x="7" y="9" width="3.5" height="15" rx="1.25" className="fill-white" />
        <rect
          x="14.25"
          y="12"
          width="3.5"
          height="12"
          rx="1.25"
          className="fill-[var(--wismu-teal-500)]"
        />
        <rect x="21.5" y="9" width="3.5" height="15" rx="1.25" className="fill-white" />
        <rect
          x="14.25"
          y="7"
          width="3.5"
          height="3"
          rx="1"
          className="fill-[var(--wismu-gold-500)]"
        />
      </svg>
      {!compact && (
        <span
          dir="ltr"
          className="bidi-ltr text-[1.125rem] font-bold tracking-[0.06em] text-[var(--text-primary)] whitespace-nowrap leading-none"
        >
          WISMU
        </span>
      )}
    </div>
  );
}
