import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Save } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { WORKSPACE_STAGE_ORDER } from '../../../data/workspaceConfig.ts';
import { WORKSPACE_TRANSLATIONS } from '../../../i18n/workspaceTranslations.ts';
import type { StageCompletionStatus, WorkspaceStageId } from '../../../types/workspace.ts';
import { Badge, Button, Card } from '../../ui/index.ts';

interface StageShellProps {
  stageId: WorkspaceStageId;
  status: StageCompletionStatus;
  onPrevious?: () => void;
  onNext?: () => void;
  onSaveAndContinue: () => void;
  children: ReactNode;
}

export function StageShell({
  stageId,
  status,
  onPrevious,
  onNext,
  onSaveAndContinue,
  children,
}: StageShellProps) {
  const { language, dir } = usePreferences();
  const wt = WORKSPACE_TRANSLATIONS[language];
  const copy = wt.stages[stageId];
  const stageIndex = WORKSPACE_STAGE_ORDER.indexOf(stageId) + 1;
  const isLast = stageIndex === WORKSPACE_STAGE_ORDER.length;

  const StatusIcon =
    status === 'complete' ? CheckCircle2 : status === 'incomplete' ? Clock : Circle;
  const badgeVariant =
    status === 'complete' ? 'success' : status === 'incomplete' ? 'warning' : 'neutral';

  return (
    <Card padding="lg" className="space-y-6">
      <div className="space-y-3 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-accent)]">
            0{stageIndex} / 0{WORKSPACE_STAGE_ORDER.length}
          </span>
          <Badge variant={badgeVariant} icon={<StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />}>
            {wt.nav.statuses[status]}
          </Badge>
        </div>

        <h2 className="text-xl font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
          {copy.title}
        </h2>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {copy.instructions}
        </p>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">{copy.explanation}</p>
      </div>

      <div className="space-y-5">{children}</div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
        <div>
          {onPrevious && (
            <Button
              variant="outline"
              size="sm"
              onClick={onPrevious}
              startIcon={
                <ArrowLeft
                  className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
              }
            >
              {wt.nav.previous}
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onNext && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onNext}
              endIcon={
                <ArrowRight
                  className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
              }
            >
              {wt.nav.next}
            </Button>
          )}
          <Button
            variant="primary"
            size="md"
            onClick={onSaveAndContinue}
            startIcon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            {isLast ? wt.nav.saveStage : wt.nav.saveAndContinue}
          </Button>
        </div>
      </div>
    </Card>
  );
}
