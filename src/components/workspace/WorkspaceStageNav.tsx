import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { WORKSPACE_STAGE_ORDER } from '../../data/workspaceConfig.ts';
import { WORKSPACE_TRANSLATIONS } from '../../i18n/workspaceTranslations.ts';
import type { StageCompletionStatus, WorkspaceStageId } from '../../types/workspace.ts';

interface WorkspaceStageNavProps {
  activeStage: WorkspaceStageId;
  stageStatuses: Record<WorkspaceStageId, StageCompletionStatus>;
  onSelectStage: (stage: WorkspaceStageId) => void;
}

export function WorkspaceStageNav({
  activeStage,
  stageStatuses,
  onSelectStage,
}: WorkspaceStageNavProps) {
  const { language } = usePreferences();
  const wt = WORKSPACE_TRANSLATIONS[language];

  return (
    <nav aria-label={wt.nav.label} className="w-full">
      {/* Horizontal scrollable bar on tablet/mobile */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-2">
        {WORKSPACE_STAGE_ORDER.map((stageId, index) => {
          const active = activeStage === stageId;
          const status = stageStatuses[stageId];
          const StatusIcon =
            status === 'complete' ? CheckCircle2 : status === 'incomplete' ? Clock : Circle;
          return (
            <button
              key={stageId}
              type="button"
              onClick={() => onSelectStage(stageId)}
              aria-current={active ? 'step' : undefined}
              className={`inline-flex items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] text-[var(--wismu-teal-800)] dark:bg-[var(--wismu-teal-900)]/55 dark:text-[#98e1e6]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              <span className="font-mono tabular-nums text-[11px] opacity-80">
                0{index + 1}
              </span>
              <span>{wt.stages[stageId].shortTitle}</span>
              <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {/* Vertical institutional rail on desktop */}
      <ol className="hidden lg:flex lg:flex-col gap-1 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[var(--shadow-xs)]">
        {WORKSPACE_STAGE_ORDER.map((stageId, index) => {
          const active = activeStage === stageId;
          const status = stageStatuses[stageId];
          const StatusIcon =
            status === 'complete' ? CheckCircle2 : status === 'incomplete' ? Clock : Circle;
          const statusColor =
            status === 'complete'
              ? 'text-[var(--status-success-fg)]'
              : status === 'incomplete'
                ? 'text-[var(--brand-accent)]'
                : 'text-[var(--text-muted)]';

          return (
            <li key={stageId}>
              <button
                type="button"
                onClick={() => onSelectStage(stageId)}
                aria-current={active ? 'step' : undefined}
                className={`flex w-full items-center justify-between gap-2.5 rounded-[var(--radius-md)] px-3 py-2.5 text-start transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--wismu-navy-50)] text-[var(--wismu-navy-900)] font-semibold dark:bg-[var(--wismu-navy-800)]/75 dark:text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono tabular-nums text-[11px] text-[var(--text-muted)] shrink-0">
                    0{index + 1}
                  </span>
                  <span className="text-[13px] truncate">{wt.stages[stageId].title}</span>
                </span>
                <StatusIcon
                  className={`h-4 w-4 shrink-0 ${statusColor}`}
                  aria-label={wt.nav.statuses[status]}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
