import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Clock,
  History,
  Save,
  Sparkles,
  Square,
  Target,
  Video,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import type {
  PresenceAttemptApiRecord,
  PresenceCoachFeedbackApi,
} from '../../services/api/wismuApi.ts';
import {
  computeModuleProgressPercent,
  type CoachingStageId,
  type PresenceModule,
  type PresenceModuleProgress,
} from '../../types/presence.ts';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ProgressBar,
  ProgressRing,
  Textarea,
} from '../ui/index.ts';
import { CoachingCycleBar } from './CoachingCycleBar.tsx';
import { PresenceDemonstrationPanel } from './PresenceDemonstrationPanel.tsx';

interface PresenceModuleViewProps {
  module: PresenceModule;
  pathwayLabel: string;
  pathwayImage: string;
  totalInPathway: number;
  progress: PresenceModuleProgress;
  onToggleStage: (stage: CoachingStageId) => void;
  onToggleCheck: (index: number) => void;
  onUpdateField: (field: 'practiceNotes' | 'feedbackNote' | 'improvementGoal', value: string) => void;
  onBackToList: () => void;
  onSelectPrev?: () => void;
  onSelectNext?: () => void;
  onOpenVideoPreview: () => void;
  canUseBackend?: boolean;
  isSavingProgress?: boolean;
  isCoaching?: boolean;
  isSavingAttempt?: boolean;
  coachingError?: string | null;
  coachingFeedback?: PresenceCoachFeedbackApi | null;
  attempts?: PresenceAttemptApiRecord[];
  onRequestCoaching?: () => void;
  onSaveAttempt?: () => void;
}

export function PresenceModuleView({
  module,
  pathwayLabel,
  pathwayImage,
  totalInPathway,
  progress,
  onToggleStage,
  onToggleCheck,
  onUpdateField,
  onBackToList,
  onSelectPrev,
  onSelectNext,
  onOpenVideoPreview,
  canUseBackend = false,
  isSavingProgress = false,
  isCoaching = false,
  isSavingAttempt = false,
  coachingError = null,
  coachingFeedback = null,
  attempts = [],
  onRequestCoaching,
  onSaveAttempt,
}: PresenceModuleViewProps) {
  const { language, dir, studioT } = usePreferences();
  const mv = studioT.presence.moduleView;
  const percent = computeModuleProgressPercent(module, progress);
  const completedChecks = Object.values(progress.checkedAssessment).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {language !== 'en' && (
        <Alert variant="info" title={studioT.presence.brandTitle}>
          {studioT.common.curriculumLanguageNotice}
        </Alert>
      )}

      {/* Module header card */}
      <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBackToList}
            startIcon={
              <ArrowLeft
                className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
            }
          >
            {mv.allModulesPrefix} · {pathwayLabel}
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSelectPrev}
              disabled={!onSelectPrev}
              aria-label={mv.previousModule}
            >
              <ArrowLeft
                className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
            </Button>
            <span
              dir="ltr"
              className="bidi-ltr font-mono text-xs text-[var(--text-muted)] tabular-nums px-1"
            >
              {String(module.number).padStart(2, '0')} / {String(totalInPathway).padStart(2, '0')}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSelectNext}
              disabled={!onSelectNext}
              aria-label={mv.nextModule}
            >
              <ArrowRight
                className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pt-2 border-t border-[var(--border-subtle)]">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={module.pathway === 'teaching' ? 'teal' : 'navy'}>
                {pathwayLabel}
              </Badge>
              <Badge variant="gold" className="tabular-nums">
                {mv.moduleBadgePrefix} {module.number}
              </Badge>
            </div>
            <h2
              dir="auto"
              className="bidi-isolate text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] font-[var(--font-serif)]"
            >
              {module.title}
            </h2>
            <p
              dir="auto"
              className="bidi-isolate text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed"
            >
              {module.subtitle}
            </p>
          </div>

          <div className="shrink-0">
            <ProgressRing value={percent} size={64} strokeWidth={5} label={mv.sessionProgress} />
          </div>
        </div>

        <ProgressBar
          value={percent}
          tone="teal"
          label={`${mv.progressFormulaPrefix} (${progress.completedStages.length}/5 · ${completedChecks}/${module.selfAssessment.length})`}
          showValue
        />
      </div>

      {/* Interactive 5-stage Coaching Cycle */}
      <CoachingCycleBar
        completedStages={progress.completedStages}
        onToggleStage={onToggleStage}
      />

      {/* Learning Objectives + Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[var(--brand-secondary)]" aria-hidden="true" />
              <CardTitle>{mv.learningObjectives}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {module.learningObjectives.map((obj, i) => (
                <li
                  key={obj}
                  className="flex items-start gap-2.5 text-sm text-[var(--text-primary)] leading-relaxed"
                >
                  <span
                    dir="ltr"
                    className="bidi-ltr font-mono text-xs font-semibold text-[var(--brand-secondary)] mt-0.5 tabular-nums"
                  >
                    0{i + 1}
                  </span>
                  <span dir="auto" className="bidi-isolate">
                    {obj}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>{mv.explanationHeading}</CardTitle>
          </CardHeader>
          <CardContent>
            <p
              dir="auto"
              className="bidi-isolate text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]"
            >
              {module.explanation}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Illustrations / Demonstration Area */}
      <PresenceDemonstrationPanel
        cue={module.demonstrationCue}
        pathwayImage={pathwayImage}
        pathwayLabel={pathwayLabel}
      />

      {/* Appropriate vs Contextually Inappropriate Use */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[var(--status-success-fg)]" aria-hidden="true" />
              <CardTitle>{mv.appropriateUse}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {module.appropriateUse.map((ex) => (
                <li
                  key={ex}
                  dir="auto"
                  className="bidi-isolate rounded-[var(--radius-md)] border border-[var(--status-success-border)] bg-[var(--status-success-bg)]/45 p-3 text-sm leading-relaxed text-[var(--text-primary)]"
                >
                  {ex}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[var(--status-warning-fg)]" aria-hidden="true" />
              <CardTitle>{mv.inappropriateUse}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {module.inappropriateUse.map((ex) => (
                <li
                  key={ex}
                  dir="auto"
                  className="bidi-isolate rounded-[var(--radius-md)] border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)]/45 p-3 text-sm leading-relaxed text-[var(--text-primary)]"
                >
                  {ex}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Practice Activity + Self-Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>
                <span>{mv.practiceActivityPrefix}: </span>
                <span dir="auto" className="bidi-isolate">
                  {module.practiceActivity.title}
                </span>
              </CardTitle>
              <Badge variant="neutral" icon={<Clock className="h-3 w-3" aria-hidden="true" />}>
                <span className="tabular-nums">
                  {module.practiceActivity.durationMinutes} {studioT.common.minutesUnit}
                </span>
              </Badge>
            </div>
            <CardDescription>
              <span dir="auto" className="bidi-isolate">
                {module.practiceActivity.instructions}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/65 p-3.5 text-xs sm:text-sm text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--brand-secondary)]">
                {mv.observationPrompt}{' '}
              </span>
              <span dir="auto" className="bidi-isolate">
                {module.practiceActivity.observablePrompt}
              </span>
            </div>

            <Textarea
              label={mv.practiceNotesLabel}
              rows={3}
              placeholder={mv.practiceNotesPlaceholder}
              value={progress.practiceNotes}
              onChange={(e) => onUpdateField('practiceNotes', e.target.value)}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <span className="text-xs text-[var(--text-muted)]">{mv.videoPlannedHint}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenVideoPreview}
                startIcon={<Video className="h-4 w-4" aria-hidden="true" />}
              >
                {mv.futureVideoButton}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>{mv.selfAssessmentTitle}</CardTitle>
            <CardDescription>{mv.selfAssessmentSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {module.selfAssessment.map((statement, index) => {
              const checked = Boolean(progress.checkedAssessment[index]);
              return (
                <button
                  key={statement}
                  type="button"
                  onClick={() => onToggleCheck(index)}
                  aria-pressed={checked}
                  className={`flex w-full items-start gap-2.5 rounded-[var(--radius-md)] border p-3 text-start transition-colors cursor-pointer ${
                    checked
                      ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)]/55 dark:bg-[var(--wismu-teal-900)]/25'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {checked ? (
                    <CheckSquare
                      className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-secondary)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="h-4 w-4 shrink-0 mt-0.5 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    dir="auto"
                    className="bidi-isolate text-xs sm:text-sm leading-relaxed text-[var(--text-primary)]"
                  >
                    {statement}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Feedback & Improvement */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{mv.feedbackHeading}</CardTitle>
              <CardDescription>{mv.feedbackSubtitle}</CardDescription>
            </div>
            {canUseBackend && (
              <div className="flex flex-wrap items-center gap-2">
                {isSavingProgress && (
                  <span className="text-xs text-[var(--text-muted)]">Saving…</span>
                )}
                {onSaveAttempt && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSavingAttempt || progress.practiceNotes.trim().length < 5}
                    onClick={onSaveAttempt}
                    startIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    {isSavingAttempt ? 'Saving attempt…' : 'Log Practice Attempt'}
                  </Button>
                )}
                {onRequestCoaching && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={isCoaching || progress.practiceNotes.trim().length < 10}
                    onClick={onRequestCoaching}
                    startIcon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    {isCoaching ? 'Coaching…' : 'Get AI Coaching Feedback'}
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Textarea
              label={mv.feedbackLabel}
              rows={3}
              value={progress.feedbackNote}
              onChange={(e) => onUpdateField('feedbackNote', e.target.value)}
            />
            <Textarea
              label={mv.improvementLabel}
              rows={3}
              value={progress.improvementGoal}
              onChange={(e) => onUpdateField('improvementGoal', e.target.value)}
            />
          </div>

          {!canUseBackend && (
            <Alert variant="info" title="Sign in for persistent tracking & AI coaching">
              Sign in to save your progress, practice attempts, and receive observable-behaviour
              coaching feedback powered by WISMU PRESENCE.
            </Alert>
          )}

          {coachingError && (
            <Alert variant="error" title="Coaching feedback unavailable">
              {coachingError}
            </Alert>
          )}

          {coachingFeedback && (
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="teal">AI Coaching Feedback</Badge>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {coachingFeedback.focusArea}
                  </span>
                </div>
              </div>
              <p dir="auto" className="bidi-isolate text-sm text-[var(--text-primary)] leading-relaxed">
                {coachingFeedback.feedbackSummary}
              </p>
              <p dir="auto" className="bidi-isolate text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {coachingFeedback.personalisedFeedback}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--status-success-fg)]">
                    Observable Strengths
                  </h4>
                  <ul className="space-y-1 text-xs sm:text-sm text-[var(--text-primary)] list-disc ps-4">
                    {coachingFeedback.observableStrengths.map((s) => (
                      <li key={s} dir="auto" className="bidi-isolate">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--brand-secondary)]">
                    Improvement Recommendations
                  </h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-primary)]">
                    {coachingFeedback.improvementRecommendations.map((rec) => (
                      <li
                        key={`${rec.area}-${rec.recommendation}`}
                        className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
                      >
                        <div className="font-medium">{rec.area}</div>
                        <div dir="auto" className="bidi-isolate text-[var(--text-secondary)]">
                          {rec.recommendation}
                        </div>
                        <div dir="auto" className="bidi-isolate text-xs text-[var(--text-muted)] mt-1">
                          Observable cue: {rec.observableCue}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                {coachingFeedback.ethicalGuardrailNote}
              </div>
            </div>
          )}

          {attempts.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Practice Attempt History ({attempts.length})</span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pe-1">
                {attempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-muted)]">
                      <span>{new Date(attempt.createdAt).toLocaleString()}</span>
                      <Badge variant={attempt.aiFeedback ? 'teal' : 'neutral'}>
                        {attempt.aiFeedback ? 'Coached' : 'Logged'} · {attempt.checkedCount}/
                        {attempt.totalChecks}
                      </Badge>
                    </div>
                    <p dir="auto" className="bidi-isolate text-[var(--text-primary)]">
                      {attempt.reflection}
                    </p>
                    {attempt.improvementGoal && (
                      <p dir="auto" className="bidi-isolate text-[var(--text-secondary)]">
                        Goal: {attempt.improvementGoal}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
