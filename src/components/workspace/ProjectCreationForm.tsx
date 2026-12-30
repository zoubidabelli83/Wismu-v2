import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { createEmptyBrief } from '../../data/workspaceConfig.ts';
import { WORKSPACE_TRANSLATIONS } from '../../i18n/workspaceTranslations.ts';
import type { DeliveryFormat, ProjectBriefData } from '../../types/workspace.ts';
import type { Language } from '../../types/navigation.ts';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Textarea,
} from '../ui/index.ts';

interface ProjectCreationFormProps {
  onCancel: () => void;
  onCreate: (brief: ProjectBriefData) => void | Promise<void>;
  submitting?: boolean;
  submitError?: string | null;
}

type BriefErrors = Partial<Record<keyof ProjectBriefData, string>>;

const DELIVERY_FORMATS: DeliveryFormat[] = ['face_to_face', 'online', 'blended'];

export function ProjectCreationForm({
  onCancel,
  onCreate,
  submitting = false,
  submitError = null,
}: ProjectCreationFormProps) {
  const { language, dir, t } = usePreferences();
  const wt = WORKSPACE_TRANSLATIONS[language];
  const f = wt.creation.fields;

  const [brief, setBrief] = useState<ProjectBriefData>(() => createEmptyBrief(language));
  const [errors, setErrors] = useState<BriefErrors>({});

  const updateField = <K extends keyof ProjectBriefData>(key: K, value: ProjectBriefData[K]) => {
    setBrief((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: BriefErrors = {};

    if (!brief.title.trim()) nextErrors.title = wt.creation.validationRequired;
    if (!brief.discipline.trim()) nextErrors.discipline = wt.creation.validationRequired;
    if (!brief.description.trim()) nextErrors.description = wt.creation.validationRequired;
    if (!brief.targetAudience.trim()) nextErrors.targetAudience = wt.creation.validationRequired;
    if (!brief.learnerLevel.trim()) nextErrors.learnerLevel = wt.creation.validationRequired;
    if (!brief.learnerCount.trim()) {
      nextErrors.learnerCount = wt.creation.validationRequired;
    } else if (!/^\d+$/.test(brief.learnerCount.trim()) || Number(brief.learnerCount) <= 0) {
      nextErrors.learnerCount = wt.creation.validationPositiveNumber;
    }
    if (!brief.duration.trim()) nextErrors.duration = wt.creation.validationRequired;
    if (!brief.countryContext.trim()) nextErrors.countryContext = wt.creation.validationRequired;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onCreate({
      ...brief,
      title: brief.title.trim(),
      discipline: brief.discipline.trim(),
      description: brief.description.trim(),
      targetAudience: brief.targetAudience.trim(),
      learnerLevel: brief.learnerLevel.trim(),
      learnerCount: brief.learnerCount.trim(),
      duration: brief.duration.trim(),
      countryContext: brief.countryContext.trim(),
      prerequisites: brief.prerequisites.trim(),
      availableResources: brief.availableResources.trim(),
      constraints: brief.constraints.trim(),
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mb-1"
          >
            <ArrowLeft
              className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
              aria-hidden="true"
            />
            <span>{wt.creation.backToHub}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {wt.creation.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{wt.creation.subtitle}</p>
        </div>
      </div>

      <Alert variant="info" title={wt.hub.sessionNoticeTitle}>
        {wt.hub.sessionNoticeBody}
      </Alert>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* 1. Identity */}
        <Card>
          <CardHeader>
            <CardTitle>{wt.creation.sectionIdentity}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={f.title}
                placeholder={f.titlePlaceholder}
                value={brief.title}
                onChange={(e) => updateField('title', e.target.value)}
                error={errors.title}
                required
              />
              <Input
                label={f.discipline}
                placeholder={f.disciplinePlaceholder}
                value={brief.discipline}
                onChange={(e) => updateField('discipline', e.target.value)}
                error={errors.discipline}
                required
              />
            </div>

            <Textarea
              label={f.description}
              placeholder={f.descriptionPlaceholder}
              value={brief.description}
              onChange={(e) => updateField('description', e.target.value)}
              error={errors.description}
              rows={3}
              required
            />
          </CardContent>
        </Card>

        {/* 2. Learners & Delivery */}
        <Card>
          <CardHeader>
            <CardTitle>{wt.creation.sectionDelivery}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={f.targetAudience}
                placeholder={f.targetAudiencePlaceholder}
                value={brief.targetAudience}
                onChange={(e) => updateField('targetAudience', e.target.value)}
                error={errors.targetAudience}
                required
              />
              <Input
                label={f.learnerLevel}
                placeholder={f.learnerLevelPlaceholder}
                value={brief.learnerLevel}
                onChange={(e) => updateField('learnerLevel', e.target.value)}
                error={errors.learnerLevel}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label={f.learnerCount}
                type="number"
                min={1}
                placeholder={f.learnerCountPlaceholder}
                value={brief.learnerCount}
                onChange={(e) => updateField('learnerCount', e.target.value)}
                error={errors.learnerCount}
                required
              />
              <Input
                label={f.duration}
                placeholder={f.durationPlaceholder}
                value={brief.duration}
                onChange={(e) => updateField('duration', e.target.value)}
                error={errors.duration}
                required
              />
              <Select
                label={f.instructionLanguage}
                value={brief.instructionLanguage}
                onChange={(e) => updateField('instructionLanguage', e.target.value as Language)}
                options={[
                  { value: 'en', label: t.language.en },
                  { value: 'fr', label: t.language.fr },
                  { value: 'ar', label: t.language.ar },
                ]}
              />
            </div>

            <fieldset className="space-y-2 pt-1">
              <legend className="text-sm font-medium text-[var(--text-primary)]">
                {f.deliveryFormat}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DELIVERY_FORMATS.map((fmt) => {
                  const active = brief.deliveryFormat === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => updateField('deliveryFormat', fmt)}
                      aria-pressed={active}
                      className={`h-10 rounded-[var(--radius-md)] border px-4 text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] text-[var(--wismu-teal-800)] dark:bg-[var(--wismu-teal-900)]/55 dark:text-[#98e1e6]'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {wt.creation.deliveryFormats[fmt]}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </CardContent>
        </Card>

        {/* 3. Context & Constraints */}
        <Card>
          <CardHeader>
            <CardTitle>{wt.creation.sectionContext}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label={f.countryContext}
              placeholder={f.countryContextPlaceholder}
              value={brief.countryContext}
              onChange={(e) => updateField('countryContext', e.target.value)}
              error={errors.countryContext}
              required
            />
            <Textarea
              label={f.prerequisites}
              placeholder={f.prerequisitesPlaceholder}
              value={brief.prerequisites}
              onChange={(e) => updateField('prerequisites', e.target.value)}
              rows={2}
            />
            <Textarea
              label={f.availableResources}
              placeholder={f.availableResourcesPlaceholder}
              value={brief.availableResources}
              onChange={(e) => updateField('availableResources', e.target.value)}
              rows={2}
            />
            <Textarea
              label={f.constraints}
              placeholder={f.constraintsPlaceholder}
              value={brief.constraints}
              onChange={(e) => updateField('constraints', e.target.value)}
              rows={2}
            />
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel} disabled={submitting}>
            {t.common.cancel}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            endIcon={
              <ArrowRight
                className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
            }
          >
            {submitting
              ? language === 'fr'
                ? 'Enregistrement…'
                : language === 'ar'
                  ? 'جارٍ الحفظ…'
                  : 'Saving…'
              : wt.creation.submit}
          </Button>
        </div>
      </form>
    </div>
  );
}
