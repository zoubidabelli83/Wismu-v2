import { usePreferences } from '../../context/PreferencesContext.tsx';
import { WORKSPACE_STAGE_ORDER } from '../../data/workspaceConfig.ts';
import { WORKSPACE_TRANSLATIONS } from '../../i18n/workspaceTranslations.ts';
import type {
  StageCompletionStatus,
  WorkspaceStageId,
  WorkspaceStagesData,
} from '../../types/workspace.ts';
import { Textarea } from '../ui/index.ts';
import { StageShell } from './stages/StageShell.tsx';
import {
  ActivitiesListEditor,
  AssessmentsListEditor,
  ModulesListEditor,
  ObjectivesListEditor,
} from './stages/StructuredListEditor.tsx';

interface WorkspaceStageFormsProps {
  activeStage: WorkspaceStageId;
  stages: WorkspaceStagesData;
  stageStatus: StageCompletionStatus;
  onChangeStages: (next: WorkspaceStagesData) => void;
  onNavigateStage: (stage: WorkspaceStageId) => void;
  onSaveAndContinue: () => void;
}

export function WorkspaceStageForms({
  activeStage,
  stages,
  stageStatus,
  onChangeStages,
  onNavigateStage,
  onSaveAndContinue,
}: WorkspaceStageFormsProps) {
  const { language } = usePreferences();
  const labels = WORKSPACE_TRANSLATIONS[language].stageForms.labels;

  const idx = WORKSPACE_STAGE_ORDER.indexOf(activeStage);
  const previousStage = idx > 0 ? WORKSPACE_STAGE_ORDER[idx - 1] : undefined;
  const nextStage =
    idx < WORKSPACE_STAGE_ORDER.length - 1 ? WORKSPACE_STAGE_ORDER[idx + 1] : undefined;

  const renderFields = () => {
    switch (activeStage) {
      case 'concept':
        return (
          <>
            <Textarea
              label={labels.problemStatement}
              value={stages.concept.problemStatement}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  concept: { ...stages.concept, problemStatement: e.target.value },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.pedagogicalRationale}
              value={stages.concept.pedagogicalRationale}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  concept: { ...stages.concept, pedagogicalRationale: e.target.value },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.scopeBoundaries}
              value={stages.concept.scopeBoundaries}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  concept: { ...stages.concept, scopeBoundaries: e.target.value },
                })
              }
              rows={3}
              required
            />
          </>
        );

      case 'needs_analysis':
        return (
          <>
            <Textarea
              label={labels.learnerChallenges}
              value={stages.needs_analysis.learnerChallenges}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  needs_analysis: {
                    ...stages.needs_analysis,
                    learnerChallenges: e.target.value,
                  },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.priorMastery}
              value={stages.needs_analysis.priorMastery}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  needs_analysis: { ...stages.needs_analysis, priorMastery: e.target.value },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.contextualFactors}
              value={stages.needs_analysis.contextualFactors}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  needs_analysis: {
                    ...stages.needs_analysis,
                    contextualFactors: e.target.value,
                  },
                })
              }
              rows={2}
            />
            <Textarea
              label={labels.successIndicators}
              value={stages.needs_analysis.successIndicators}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  needs_analysis: {
                    ...stages.needs_analysis,
                    successIndicators: e.target.value,
                  },
                })
              }
              rows={3}
              required
            />
          </>
        );

      case 'objectives':
        return (
          <>
            <Textarea
              label={labels.overarchingGoal}
              value={stages.objectives.overarchingGoal}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  objectives: { ...stages.objectives, overarchingGoal: e.target.value },
                })
              }
              rows={2}
              required
            />
            <ObjectivesListEditor
              items={stages.objectives.items}
              onChange={(items) =>
                onChangeStages({
                  ...stages,
                  objectives: { ...stages.objectives, items },
                })
              }
            />
          </>
        );

      case 'architecture':
        return (
          <>
            <Textarea
              label={labels.sequencingApproach}
              value={stages.architecture.sequencingApproach}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  architecture: { ...stages.architecture, sequencingApproach: e.target.value },
                })
              }
              rows={3}
              required
            />
            <ModulesListEditor
              items={stages.architecture.modules}
              onChange={(modules) =>
                onChangeStages({
                  ...stages,
                  architecture: { ...stages.architecture, modules },
                })
              }
            />
          </>
        );

      case 'methodology':
        return (
          <>
            <Textarea
              label={labels.primaryStrategy}
              value={stages.methodology.primaryStrategy}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  methodology: { ...stages.methodology, primaryStrategy: e.target.value },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.facilitationNotes}
              value={stages.methodology.facilitationNotes}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  methodology: { ...stages.methodology, facilitationNotes: e.target.value },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.inclusionStrategy}
              value={stages.methodology.inclusionStrategy}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  methodology: { ...stages.methodology, inclusionStrategy: e.target.value },
                })
              }
              rows={2}
            />
          </>
        );

      case 'content':
        return (
          <>
            <Textarea
              label={labels.keyConcepts}
              value={stages.content.keyConcepts}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  content: { ...stages.content, keyConcepts: e.target.value },
                })
              }
              rows={4}
              required
            />
            <Textarea
              label={labels.readingGuide}
              value={stages.content.readingGuide}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  content: { ...stages.content, readingGuide: e.target.value },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.terminologyNotes}
              value={stages.content.terminologyNotes}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  content: { ...stages.content, terminologyNotes: e.target.value },
                })
              }
              rows={2}
            />
          </>
        );

      case 'activities':
        return (
          <>
            <Textarea
              label={labels.engagementApproach}
              value={stages.activities.engagementApproach}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  activities: { ...stages.activities, engagementApproach: e.target.value },
                })
              }
              rows={3}
              required
            />
            <ActivitiesListEditor
              items={stages.activities.items}
              onChange={(items) =>
                onChangeStages({
                  ...stages,
                  activities: { ...stages.activities, items },
                })
              }
            />
          </>
        );

      case 'assessment':
        return (
          <>
            <Textarea
              label={labels.alignmentSummary}
              value={stages.assessment.alignmentSummary}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  assessment: { ...stages.assessment, alignmentSummary: e.target.value },
                })
              }
              rows={3}
              required
            />
            <Textarea
              label={labels.feedbackApproach}
              value={stages.assessment.feedbackApproach}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  assessment: { ...stages.assessment, feedbackApproach: e.target.value },
                })
              }
              rows={2}
            />
            <AssessmentsListEditor
              items={stages.assessment.items}
              onChange={(items) =>
                onChangeStages({
                  ...stages,
                  assessment: { ...stages.assessment, items },
                })
              }
            />
          </>
        );

      case 'quality': {
        const checkKeys = Object.keys(stages.quality.checks) as Array<
          keyof typeof stages.quality.checks
        >;
        return (
          <>
            <div className="space-y-2.5">
              {checkKeys.map((key) => (
                <label
                  key={key}
                  className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/35 p-3.5 text-sm text-[var(--text-primary)] leading-snug cursor-pointer hover:border-[var(--border-strong)] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={stages.quality.checks[key]}
                    onChange={(e) =>
                      onChangeStages({
                        ...stages,
                        quality: {
                          ...stages.quality,
                          checks: { ...stages.quality.checks, [key]: e.target.checked },
                        },
                      })
                    }
                    className="mt-0.5 h-4 w-4 rounded accent-[var(--brand-secondary)] shrink-0 cursor-pointer"
                  />
                  <span>{labels.qualityChecks[key]}</span>
                </label>
              ))}
            </div>
            <Textarea
              label={labels.reviewNotes}
              value={stages.quality.reviewNotes}
              onChange={(e) =>
                onChangeStages({
                  ...stages,
                  quality: { ...stages.quality, reviewNotes: e.target.value },
                })
              }
              rows={3}
              required
            />
          </>
        );
      }
    }
  };

  return (
    <StageShell
      stageId={activeStage}
      status={stageStatus}
      onPrevious={previousStage ? () => onNavigateStage(previousStage) : undefined}
      onNext={nextStage ? () => onNavigateStage(nextStage) : undefined}
      onSaveAndContinue={onSaveAndContinue}
    >
      {renderFields()}
    </StageShell>
  );
}
