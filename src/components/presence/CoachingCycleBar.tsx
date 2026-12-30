import {
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  MessageSquare,
  Repeat,
  TrendingUp,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import type { CoachingStageId } from '../../types/presence.ts';

const STAGE_ORDER: Array<{ id: CoachingStageId; icon: typeof BookOpen }> = [
  { id: 'learn', icon: BookOpen },
  { id: 'observe', icon: Eye },
  { id: 'practise', icon: Repeat },
  { id: 'feedback', icon: MessageSquare },
  { id: 'improve', icon: TrendingUp },
];

interface CoachingCycleBarProps {
  completedStages?: CoachingStageId[];
  onToggleStage?: (stage: CoachingStageId) => void;
  compact?: boolean;
}

export function CoachingCycleBar({
  completedStages = [],
  onToggleStage,
  compact = false,
}: CoachingCycleBarProps) {
  const { studioT, dir } = usePreferences();
  const cycleCopy = studioT.presence.coachingCycle;
  const isInteractive = Boolean(onToggleStage);

  return (
    <div
      className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-xs)]"
      role="region"
      aria-label={cycleCopy.ariaLabel}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-secondary)]">
          {cycleCopy.headerLine}
        </p>
        {isInteractive && (
          <span dir="ltr" className="bidi-ltr text-xs font-mono tabular-nums text-[var(--text-muted)]">
            {completedStages.length} / {STAGE_ORDER.length}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {STAGE_ORDER.map((stage, index) => {
          const Icon = stage.icon;
          const stageCopy = cycleCopy.stages[stage.id];
          const done = completedStages.includes(stage.id);
          const content = (
            <div className="flex items-start gap-3 w-full">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border transition-colors ${
                  done
                    ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary)] text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {done ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Icon className="h-4 w-4" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1 text-start">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                    {index + 1}.
                  </span>
                  <span
                    className={`text-sm font-semibold truncate ${
                      done ? 'text-[var(--brand-secondary)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {stageCopy.label}
                  </span>
                </div>
                {!compact && (
                  <p className="mt-0.5 text-xs leading-snug text-[var(--text-secondary)]">
                    {stageCopy.hint}
                  </p>
                )}
              </div>
              {index < STAGE_ORDER.length - 1 && (
                <ArrowRight
                  className={`hidden lg:block h-3.5 w-3.5 shrink-0 self-center text-[var(--text-muted)]/60 ${
                    dir === 'rtl' ? 'scale-x-[-1]' : ''
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          );

          if (isInteractive) {
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onToggleStage?.(stage.id)}
                aria-pressed={done}
                className={`flex items-center rounded-[var(--radius-lg)] border p-3 transition-colors cursor-pointer ${
                  done
                    ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)]/65 dark:bg-[var(--wismu-teal-900)]/30'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={stage.id}
              className="flex items-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-3"
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
