import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { LEARNING_DESIGN_STAGES } from '../../data/dashboardDefaults.ts';
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations.ts';
import type { LearningDesignStageId, StageCompletionState } from '../../types/dashboard.ts';
import type { RouteId } from '../../types/navigation.ts';

interface LearningDesignProgressProps {
  stageStates?: Partial<Record<LearningDesignStageId, StageCompletionState>>;
  onNavigate: (route: RouteId) => void;
}

export function LearningDesignProgress({
  stageStates,
  onNavigate,
}: LearningDesignProgressProps) {
  const { language, dir } = usePreferences();
  const dt = DASHBOARD_TRANSLATIONS[language];

  return (
    <section aria-labelledby="dashboard-stages-heading" className="space-y-4">
      <div className="space-y-1">
        <h2
          id="dashboard-stages-heading"
          className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
        >
          {dt.progress.title}
        </h2>
        <p className="text-sm text-[var(--text-secondary)] max-w-[68ch]">
          {dt.progress.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {LEARNING_DESIGN_STAGES.map((stage) => {
          const state: StageCompletionState = stageStates?.[stage.id] ?? 'not_started';
          const copy = dt.progress.stages[stage.id];

          const StateIcon =
            state === 'complete'
              ? CheckCircle2
              : state === 'in_progress'
                ? Clock
                : Circle;

          const stateColorClass =
            state === 'complete'
              ? 'text-[var(--status-success-fg)]'
              : state === 'in_progress'
                ? 'text-[var(--brand-secondary)]'
                : 'text-[var(--text-muted)]';

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onNavigate(stage.route)}
              className="group flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-start shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)]/40 transition-colors cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-accent)]">
                    {stage.index}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${stateColorClass}`}>
                    <StateIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{dt.progress.stageStates[state]}</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                    {copy.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {copy.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end text-[var(--text-muted)] group-hover:text-[var(--brand-secondary)] transition-colors">
                <ArrowRight
                  className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
