import { AlertTriangle, BookOpen, CheckCircle2, Lightbulb } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { WORKSPACE_TRANSLATIONS } from '../../i18n/workspaceTranslations.ts';
import type { ExperienceLevel, WorkspaceStageId } from '../../types/workspace.ts';
import { Badge, Card, Select } from '../ui/index.ts';

interface StageGuidancePanelProps {
  activeStage: WorkspaceStageId;
  missingFields: string[];
  experienceLevel: ExperienceLevel;
  onChangeExperienceLevel: (level: ExperienceLevel) => void;
}

export function StageGuidancePanel({
  activeStage,
  missingFields,
  experienceLevel,
  onChangeExperienceLevel,
}: StageGuidancePanelProps) {
  const { language } = usePreferences();
  const wt = WORKSPACE_TRANSLATIONS[language];
  const g = wt.guidance;
  const stageCopy = wt.stages[activeStage];

  return (
    <aside aria-label={g.panelTitle} className="space-y-4">
      <Card padding="md" className="space-y-5">
        <div className="space-y-2 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{g.panelTitle}</h3>
            <Badge variant="navy">{g.ruleBasedBadge}</Badge>
          </div>
          <Select
            label={g.experienceLabel}
            value={experienceLevel}
            onChange={(e) => onChangeExperienceLevel(e.target.value as ExperienceLevel)}
            options={[
              { value: 'beginner', label: g.experienceLevels.beginner },
              { value: 'intermediate', label: g.experienceLevels.intermediate },
              { value: 'advanced', label: g.experienceLevels.advanced },
            ]}
          />
        </div>

        {/* Missing information warnings */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            {missingFields.length > 0 ? (
              <AlertTriangle
                className="h-3.5 w-3.5 text-[var(--brand-accent)] shrink-0"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-3.5 w-3.5 text-[var(--status-success-fg)] shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{g.warningsHeading}</span>
          </h4>

          {missingFields.length === 0 ? (
            <p className="text-xs text-[var(--status-success-fg)] leading-relaxed">
              {g.noWarnings}
            </p>
          ) : (
            <ul className="space-y-1.5">
              {missingFields.map((key) => (
                <li
                  key={key}
                  className="text-xs text-[var(--status-warning-fg)] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] rounded-[var(--radius-sm)] px-2.5 py-2 leading-snug"
                >
                  {g.missingLabels[key] ?? key}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Experience-level guidance */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <h4 className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Lightbulb
              className="h-3.5 w-3.5 text-[var(--brand-secondary)] shrink-0"
              aria-hidden="true"
            />
            <span>{g.tailoredTipHeading}</span>
          </h4>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {stageCopy.experienceTips[experienceLevel]}
          </p>
        </div>

        {/* Instructional design principles */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <h4 className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            <span>{g.principlesHeading}</span>
          </h4>
          <ul className="space-y-1.5 list-disc ps-4 text-xs text-[var(--text-secondary)] leading-relaxed">
            {stageCopy.principles.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        {/* Suggested actions */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <h4 className="text-xs font-semibold text-[var(--text-primary)]">{g.actionsHeading}</h4>
          <ul className="space-y-1.5 list-disc ps-4 text-xs text-[var(--text-secondary)] leading-relaxed">
            {stageCopy.suggestedActions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </Card>
    </aside>
  );
}
