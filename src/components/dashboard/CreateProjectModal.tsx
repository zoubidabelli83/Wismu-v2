import { useState, type FormEvent } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations.ts';
import { projectsApi, type ProjectRecord } from '../../services/api/wismuApi.ts';
import type { RouteId } from '../../types/navigation.ts';
import { Alert, Button, Input, Modal } from '../ui/index.ts';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
  onCreated?: (project: ProjectRecord) => void;
}

export function CreateProjectModal({
  isOpen,
  onClose,
  onNavigate,
  onCreated,
}: CreateProjectModalProps) {
  const { language, t } = usePreferences();
  const dt = DASHBOARD_TRANSLATIONS[language];

  const [title, setTitle] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [audience, setAudience] = useState('');
  const [errors, setErrors] = useState<{
    title?: string;
    discipline?: string;
    audience?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const resetAndClose = () => {
    if (submitting) return;
    setErrors({});
    setSubmitError(null);
    setTitle('');
    setDiscipline('');
    setAudience('');
    onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const nextErrors: { title?: string; discipline?: string; audience?: string } = {};
    if (!title.trim() || title.trim().length < 2) {
      nextErrors.title = dt.createModal.validationRequired;
    }
    if (!discipline.trim()) nextErrors.discipline = dt.createModal.validationRequired;
    if (!audience.trim()) nextErrors.audience = dt.createModal.validationRequired;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { project } = await projectsApi.create({
        title: title.trim(),
        subject: discipline.trim(),
        targetAudience: audience.trim(),
        instructionLanguage: language,
        deliveryFormat: 'blended',
        status: 'draft',
      });

      setTitle('');
      setDiscipline('');
      setAudience('');
      setErrors({});
      onClose();
      onCreated?.(project);
      if (!onCreated) {
        onNavigate('projects', { projectId: String(project.id) });
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to create learning project.');
    } finally {
      setSubmitting(false);
    }
  };

  const createLabel =
    language === 'fr' ? 'Créer le projet' : language === 'ar' ? 'إنشاء المشروع' : 'Create Project';
  const savingLabel =
    language === 'fr' ? 'Enregistrement…' : language === 'ar' ? 'جارٍ الحفظ…' : 'Saving…';

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title={dt.createModal.title}
      description={
        language === 'fr'
          ? 'Renseignez les informations initiales pour créer et enregistrer votre projet dans PostgreSQL.'
          : language === 'ar'
            ? 'أدخل البيانات الأساسية لإنشاء مشروعك التعليمي وحفظه مباشرةً في قاعدة البيانات.'
            : 'Enter the initial project brief to save a new learning project to your workspace.'
      }
      closeLabel={t.common.close}
      size="md"
    >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        {submitError && (
          <Alert
            variant="error"
            title={
              language === 'fr'
                ? 'Échec de la création'
                : language === 'ar'
                  ? 'تعذر إنشاء المشروع'
                  : 'Unable to create project'
            }
            dismissLabel={t.common.dismiss}
            onDismiss={() => setSubmitError(null)}
          >
            {submitError}
          </Alert>
        )}

        <Input
          label={dt.createModal.projectTitleLabel}
          placeholder={dt.createModal.projectTitlePlaceholder}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          error={errors.title}
          disabled={submitting}
          required
        />

        <Input
          label={dt.createModal.disciplineLabel}
          placeholder={dt.createModal.disciplinePlaceholder}
          value={discipline}
          onChange={(e) => {
            setDiscipline(e.target.value);
            if (errors.discipline) setErrors((prev) => ({ ...prev, discipline: undefined }));
          }}
          error={errors.discipline}
          disabled={submitting}
          required
        />

        <Input
          label={dt.createModal.audienceLabel}
          placeholder={dt.createModal.audiencePlaceholder}
          value={audience}
          onChange={(e) => {
            setAudience(e.target.value);
            if (errors.audience) setErrors((prev) => ({ ...prev, audience: undefined }));
          }}
          error={errors.audience}
          disabled={submitting}
          required
        />

        <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)]">
          <Button variant="outline" onClick={resetAndClose} disabled={submitting}>
            {t.common.cancel}
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? savingLabel : createLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
