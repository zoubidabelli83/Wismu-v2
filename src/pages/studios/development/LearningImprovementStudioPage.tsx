import { Plus, Trash2, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { StructureProjectBar } from '../../../components/studios/StructureProjectBar.tsx';
import { StudioLayout } from '../../../components/studios/StudioLayout.tsx';
import { pickText } from '../../../components/studios/studioHelpers.ts';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  improvementsApi,
  type ImprovementEntryRecord,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

type ActionPriority = 'high' | 'medium' | 'low';
type ActionStatus = 'planned' | 'in-progress' | 'completed';

const PRIORITY_BADGE: Record<ActionPriority, 'error' | 'warning' | 'neutral'> = {
  high: 'error',
  medium: 'warning',
  low: 'neutral',
};

const STATUS_BADGE: Record<ImprovementEntryRecord['status'], 'neutral' | 'info' | 'success' | 'warning'> = {
  planned: 'neutral',
  'in-progress': 'info',
  completed: 'success',
  deferred: 'warning',
};

interface LearningImprovementStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function LearningImprovementStudioPage({ onNavigate }: LearningImprovementStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [actions, setActions] = useState<ImprovementEntryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mutatingId, setMutatingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const [title, setTitle] = useState('');
  const [targetArea, setTargetArea] = useState('content');
  const [priority, setPriority] = useState<ActionPriority>('medium');
  const [plannedChange, setPlannedChange] = useState('');

  const loadActions = useCallback(async () => {
    if (!selectedProjectId) {
      setActions([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await improvementsApi.list(selectedProjectId);
      setActions(res.entries.filter((entry) => entry.entryType === 'improvement'));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to load improvement actions.',
              fr: 'Impossible de charger les actions d’amélioration.',
              ar: 'تعذّر تحميل إجراءات التحسين.',
            }),
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, language]);

  useEffect(() => {
    void loadActions();
  }, [loadActions]);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId || !title.trim()) return;
    setSaving(true);
    setError('');
    try {
      const res = await improvementsApi.create(selectedProjectId, {
        entryType: 'improvement',
        title: title.trim().slice(0, 240),
        targetArea,
        priority,
        status: 'planned',
        decision: plannedChange.trim(),
      });
      setActions((prev) => [res.entry, ...prev]);
      setTitle('');
      setPlannedChange('');
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to save improvement action.',
              fr: 'Impossible d’enregistrer l’action.',
              ar: 'تعذّر حفظ إجراء التحسين.',
            }),
      );
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: number, nextStatus: ActionStatus) => {
    if (!selectedProjectId) return;
    const previous = actions;
    setActions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
    );
    setMutatingId(id);
    setError('');
    try {
      const res = await improvementsApi.update(selectedProjectId, id, { status: nextStatus });
      setActions((prev) => prev.map((item) => (item.id === id ? res.entry : item)));
      setLastSavedAt(new Date());
    } catch (err) {
      setActions(previous);
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to update status.',
              fr: 'Impossible de mettre à jour le statut.',
              ar: 'تعذّر تحديث الحالة.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const removeAction = async (id: number) => {
    if (!selectedProjectId) return;
    setMutatingId(id);
    setError('');
    try {
      await improvementsApi.remove(selectedProjectId, id);
      setActions((prev) => prev.filter((x) => x.id !== id));
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to delete improvement action.',
              fr: 'Impossible de supprimer l’action.',
              ar: 'تعذّر حذف الإجراء.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const statusCounts = actions.reduce(
    (acc, a) => {
      if (a.status === 'planned' || a.status === 'in-progress' || a.status === 'completed') {
        acc[a.status] += 1;
      }
      return acc;
    },
    { planned: 0, 'in-progress': 0, completed: 0 },
  );

  const getStatusLabel = (status: ImprovementEntryRecord['status']) => {
    if (status === 'completed') {
      return pickText(language, { en: 'Completed', fr: 'Terminé', ar: 'مكتمل' });
    }
    if (status === 'in-progress') {
      return pickText(language, { en: 'In progress', fr: 'En cours', ar: 'قيد التنفيذ' });
    }
    if (status === 'deferred') {
      return pickText(language, { en: 'Deferred', fr: 'Reporté', ar: 'مؤجّل' });
    }
    return pickText(language, { en: 'Planned', fr: 'Planifié', ar: 'مُخطّط' });
  };

  return (
    <StudioLayout
      studioId="improvement"
      pillar="development"
      title={t.nav.improvement}
      description={pickText(language, {
        en: 'Track course revisions and concrete improvement actions across every stage of your learning design ecosystem.',
        fr: 'Suivez les révisions de cours et actions d’amélioration à travers chaque étape de votre ingénierie pédagogique.',
        ar: 'تابع تعديلات المقررات وإجراءات التحسين العملية عبر مختلف مراحل التصميم التعليمي.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
    >
      <StructureProjectBar
        projects={projects}
        selectedProjectId={selectedProjectId}
        loading={loadingProjects || loading}
        onSelectProject={setSelectedProjectId}
        onRefresh={() => {
          void refreshProjects();
          void loadActions();
        }}
        onGoToProjects={() => onNavigate('projects')}
      />

      {error && (
        <Alert
          variant="error"
          title={pickText(language, { en: 'Action failed', fr: 'Échec de l’action', ar: 'تعذّر تنفيذ الإجراء' })}
          onDismiss={() => setError('')}
        >
          {error}
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>
              {pickText(language, {
                en: 'New Improvement Action',
                fr: 'Nouvelle action d’amélioration',
                ar: 'إجراء تحسين جديد',
              })}
            </CardTitle>
            <CardDescription>
              {pickText(language, {
                en: 'Link each revision to the studio it affects and assign a priority.',
                fr: 'Reliez chaque révision au studio concerné avec un niveau de priorité.',
                ar: 'اربط كل تعديل بالاستوديو المستهدف مع تحديد درجة الأولوية.',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleAdd(e)} className="space-y-4">
              <Input
                label={pickText(language, {
                  en: 'Revision title *',
                  fr: 'Titre de la révision *',
                  ar: 'عنوان التعديل *',
                })}
                placeholder={pickText(language, {
                  en: 'e.g. Simplify Unit 2 rubric criteria',
                  fr: 'ex. Clarifier la grille de l’unité 2',
                  ar: 'مثال: تبسيط معايير سلم تقدير الوحدة الثانية',
                })}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!selectedProjectId || saving}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  label={pickText(language, {
                    en: 'Target studio',
                    fr: 'Studio ciblé',
                    ar: 'الاستوديو المستهدف',
                  })}
                  value={targetArea}
                  onChange={(e) => setTargetArea(e.target.value)}
                  disabled={!selectedProjectId || saving}
                  options={[
                    { value: 'concept', label: t.nav.concept },
                    { value: 'needs-analysis', label: t.nav['needs-analysis'] },
                    { value: 'objectives', label: t.nav.objectives },
                    { value: 'architect', label: t.nav.architect },
                    { value: 'methodology', label: t.nav.methodology },
                    { value: 'content', label: t.nav.content },
                    { value: 'activity', label: t.nav.activity },
                    { value: 'assessment', label: t.nav.assessment },
                    { value: 'resources', label: t.nav.resources },
                  ]}
                />
                <Select
                  label={pickText(language, {
                    en: 'Priority',
                    fr: 'Priorité',
                    ar: 'الأولوية',
                  })}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ActionPriority)}
                  disabled={!selectedProjectId || saving}
                  options={[
                    { value: 'high', label: pickText(language, { en: 'High', fr: 'Élevée', ar: 'عالية' }) },
                    { value: 'medium', label: pickText(language, { en: 'Medium', fr: 'Moyenne', ar: 'متوسطة' }) },
                    { value: 'low', label: pickText(language, { en: 'Low', fr: 'Faible', ar: 'منخفضة' }) },
                  ]}
                />
              </div>
              <Textarea
                label={pickText(language, {
                  en: 'Planned revision details',
                  fr: 'Détails de la modification prévue',
                  ar: 'تفاصيل التعديل المخطط',
                })}
                rows={3}
                value={plannedChange}
                onChange={(e) => setPlannedChange(e.target.value)}
                disabled={!selectedProjectId || saving}
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={!selectedProjectId || !title.trim() || saving}
                startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                {saving
                  ? pickText(language, { en: 'Saving…', fr: 'Enregistrement…', ar: 'جارٍ الحفظ…' })
                  : pickText(language, {
                      en: 'Add Action',
                      fr: 'Ajouter l’action',
                      ar: 'إضافة الإجراء',
                    })}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {pickText(language, {
                en: 'Revision Action Tracker',
                fr: 'Suivi des révisions',
                ar: 'سجل متابعة التعديلات',
              })}
            </h2>
            <div className="flex flex-wrap gap-2 text-xs tabular-nums">
              <Badge variant="neutral">
                {statusCounts.planned}{' '}
                {pickText(language, { en: 'Planned', fr: 'Planifié', ar: 'مُخطّط' })}
              </Badge>
              <Badge variant="info">
                {statusCounts['in-progress']}{' '}
                {pickText(language, { en: 'In progress', fr: 'En cours', ar: 'قيد التنفيذ' })}
              </Badge>
              <Badge variant="success">
                {statusCounts.completed}{' '}
                {pickText(language, { en: 'Completed', fr: 'Terminé', ar: 'مكتمل' })}
              </Badge>
            </div>
          </div>

          {actions.length === 0 ? (
            <EmptyState
              icon={<TrendingUp className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={
                loading
                  ? pickText(language, {
                      en: 'Loading improvement actions…',
                      fr: 'Chargement des actions…',
                      ar: 'جارٍ تحميل إجراءات التحسين…',
                    })
                  : pickText(language, {
                      en: 'No improvement actions logged',
                      fr: 'Aucune action enregistrée',
                      ar: 'لا توجد إجراءات تحسين مسجّلة',
                    })
              }
              description={pickText(language, {
                en: 'Create revision tasks derived from your Quality Studio reviews or Feedback and Reflection logs.',
                fr: 'Créez des actions issues de vos revues qualité ou de vos retours pédagogiques.',
                ar: 'أضف مهام التعديل الناتجة عن مراجعات الجودة أو سجلات التغذية الراجعة.',
              })}
            />
          ) : (
            <div className="space-y-3">
              {actions.map((item) => {
                const isBusy = mutatingId === item.id;
                const plannedText = item.decision || item.observation;

                return (
                  <Card key={item.id}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={PRIORITY_BADGE[item.priority]}>
                              {item.priority === 'high'
                                ? pickText(language, { en: 'High', fr: 'Élevée', ar: 'عالية' })
                                : item.priority === 'medium'
                                  ? pickText(language, { en: 'Medium', fr: 'Moyenne', ar: 'متوسطة' })
                                  : pickText(language, { en: 'Low', fr: 'Faible', ar: 'منخفضة' })}
                            </Badge>
                            <Badge variant={STATUS_BADGE[item.status]}>
                              {getStatusLabel(item.status)}
                            </Badge>
                            <span className="text-xs text-[var(--text-muted)]">
                              {t.nav[item.targetArea as keyof typeof t.nav] ?? item.targetArea}
                            </span>
                          </div>
                          <h3 className="text-base font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => void removeAction(item.id)}
                          disabled={isBusy}
                          aria-label={pickText(language, {
                            en: 'Delete action',
                            fr: 'Supprimer',
                            ar: 'حذف الإجراء',
                          })}
                          className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] disabled:opacity-35 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      {plannedText && (
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                          {plannedText}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                        <span className="text-xs font-medium text-[var(--text-muted)]">
                          {pickText(language, { en: 'Status:', fr: 'Statut :', ar: 'الحالة:' })}
                        </span>
                        {(['planned', 'in-progress', 'completed'] as ActionStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={isBusy}
                            onClick={() => void updateStatus(item.id, st)}
                            className={`rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                              item.status === st
                                ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] text-[var(--wismu-navy-900)] dark:bg-[var(--wismu-teal-900)]/45 dark:text-white'
                                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {getStatusLabel(st)}
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </StudioLayout>
  );
}
