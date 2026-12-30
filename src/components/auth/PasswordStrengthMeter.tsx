import { Check, Circle } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import type { PasswordStrengthResult } from '../../types/auth.ts';

interface PasswordStrengthMeterProps {
  strength: PasswordStrengthResult;
}

const SEGMENT_COLORS: Record<PasswordStrengthResult['level'], string> = {
  empty: 'bg-[var(--border-subtle)]',
  weak: 'bg-[#c43a31]',
  fair: 'bg-[#b38728]',
  good: 'bg-[#0f6b72]',
  strong: 'bg-[#1a7a58]',
};

const LABEL_COLORS: Record<PasswordStrengthResult['level'], string> = {
  empty: 'text-[var(--text-muted)]',
  weak: 'text-[var(--status-error-fg)]',
  fair: 'text-[var(--status-warning-fg)]',
  good: 'text-[var(--brand-secondary)]',
  strong: 'text-[var(--status-success-fg)]',
};

export function PasswordStrengthMeter({ strength }: PasswordStrengthMeterProps) {
  const { language } = usePreferences();
  const at = AUTH_TRANSLATIONS[language];

  const requirements = [
    { met: strength.checks.minLength, label: at.strength.reqMinLength },
    { met: strength.checks.hasUpper && strength.checks.hasLower, label: at.strength.reqCase },
    { met: strength.checks.hasNumber, label: at.strength.reqNumber },
    { met: strength.checks.hasSymbol, label: at.strength.reqSymbol },
  ];

  return (
    <div className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--text-secondary)]">{at.strength.label}</span>
        <span className={`font-semibold ${LABEL_COLORS[strength.level]}`}>
          {at.strength.levels[strength.level]}
        </span>
      </div>

      <div
        className="grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-valuenow={strength.score}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-label={at.strength.label}
      >
        {[1, 2, 3, 4].map((segment) => {
          const filled = strength.score >= segment;
          return (
            <span
              key={segment}
              className={`h-1.5 rounded-full transition-colors duration-200 ${
                filled ? SEGMENT_COLORS[strength.level] : 'bg-[var(--border-default)]'
              }`}
            />
          );
        })}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
        {requirements.map((req) => (
          <li
            key={req.label}
            className={`flex items-center gap-1.5 text-[11px] ${
              req.met ? 'text-[var(--status-success-fg)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {req.met ? (
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
            )}
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
