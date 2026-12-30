import { MessageSquareText, Plus, Trash2 } from 'lucide-react';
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

type FeedbackSource = 'self' | 'peer' | 'learner' | 'institutional';

const SOURCE_LABELS: Record<FeedbackSource, { en: string; fr: string; ar: string }> = {
  self: { en: 'Self-reflection', fr: 'Auto-réflexion', ar: 'تأمل ذاتي' },
  peer: { en: 'Peer review', fr: 'Revue par les pairs', ar: 'مراجعة الأقران' },
  learner: { en: 'Learner feedback', fr: 'Retour apprenants', ar: 'تغذية راجعة من المتعلّمين' },
  institutional: { en: 'Institutional QA', fr: 'Qualité institutionnelle', ar: 'ضمان الجودة المؤسسي' },
};

const SOURCE_BADGE: Record<FeedbackSource, 'navy' | 'teal' | 'gold' | 'neutral'> = {
  self: 'navy',
  peer: 'teal',
  learner: 'gold',
  institutional: 'neutral',
};

function isFeedbackSource(value: string): value is FeedbackSource {
  return value === 'self' || value === 'peer' || value === 'learner' || value === 'institutional';
}

interface FeedbackReflectionStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function FeedbackReflectionStudioPage({ onNavigate }: FeedbackReflectionStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [entries, setEntries] = useState<ImprovementEntryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mutatingId, setMutatingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const [source, setSource] = useState<FeedbackSource>('self');
  const [sessionOrModule, setSessionOrModule] = useState('');
  const [observation, setObservation] = useState('');
  const [reflection, setReflection] = useState('');
  const [improvementDecision, setImprovementDecision] = useState('');

  const loadEntries = useCallback(async () => {
    if (!selectedProjectId) {
      setEntries([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await improvementsApi.list(selectedProjectId);
      setEntries(res.entries.filter((entry) => entry.entryType === 'feedback'));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to load feedback entries.',
              fr: 'Impossible de charger les retours.',
              ar: 'تعذّر تحميل سجلات التغذية الراجعة.',
            }),
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, language]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId || !observation.trim()) return;
    setSaving(true);
    setError('');
    try {
      const derivedTitle = (sessionOrModule.trim() || observation.trim()).slice(0, 240);
      const res = await improvementsApi.create(selectedProjectId, {
        entryType: 'feedback',
        source,
        title: derivedTitle,
        targetArea: sessionOrModule.trim(),
        observation: observation.trim(),
        reflection: reflection.trim(),
        decision: improvementDecision.trim(),
      });
      setEntries((prev) => [res.entry, ...prev]);
      setSessionOrModule('');
      setObservation('');
      setReflection('');
      setImprovementDecision('');
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to save feedback entry.',
              fr: 'Impossible d’enregistrer le retour.',
              ar: 'تعذّر حفظ سجل التغذية الراجعة.',
            }),
      );
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (id: number) => {
    if (!selectedProjectId) return;
    setMutatingId(id);
    setError('');
    try {
      await improvementsApi.remove(selectedProjectId, id);
      setEntries((prev) => prev.filter((item) => item.id !== id));
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to delete feedback entry.',
              fr: 'Impossible de supprimer la note.',
              ar: 'تعذّر حذف السجل.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <StudioLayout
      studioId="feedback"
      pillar="development"
      title={t.nav.feedback}
      description={pickText(language, {
        en: 'Log teaching feedback from learners, peers, institutional reviews, or self-reflection alongside concrete improvement decisions.',
        fr: 'Consignez retours d’apprenants, revues par les pairs, contrôles institutionnels et auto-réflexions avec vos décisions.',
        ar: 'سجّل التغذية الراجعة من المتعلّمين والأقران والمؤسسة والتأمل الذاتي مع قرارات التحسين المترتبة عليها.',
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
          void loadEntries();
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
                en: 'Record Feedback Entry',
                fr: 'Ajouter un retour',
                ar: 'تسجيل ملاحظة تغذية راجعة',
              })}
            </CardTitle>
            <CardDescription>
              {pickText(language, {
                en: 'Convert observations into actionable pedagogical decisions.',
                fr: 'Transformez chaque observation en décision pédagogique concrète.',
                ar: 'حوّل الملاحظات إلى قرارات تربوية واضحة وقابلة للتطبيق.',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleAdd(e)} className="space-y-4">
              <Select
                label={pickText(language, {
                  en: 'Feedback source',
                  fr: 'Source du retour',
                  ar: 'مصدر التغذية الراجعة',
                })}
                value={source}
                onChange={(e) => setSource(e.target.value as FeedbackSource)}
                disabled={!selectedProjectId || saving}
                options={(Object.keys(SOURCE_LABELS) as FeedbackSource[]).map((key) => ({
                  value: key,
                  label: pickText(language, SOURCE_LABELS[key]),
                }))}
              />

              <Input
                label={pickText(language, {
                  en: 'Session or module reference',
                  fr: 'Séance ou module concerné',
                  ar: 'الجلسة أو الوحدة المعنية',
                })}
                placeholder={pickText(language, {
                  en: 'e.g. Module 2 — Seminar 3',
                  fr: 'ex. Module 2 — Séminaire 3',
                  ar: 'مثال: الوحدة 2 — الجلسة 3',
                })}
                value={sessionOrModule}
                onChange={(e) => setSessionOrModule(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Textarea
                label={pickText(language, {
                  en: 'Observation / feedback received *',
                  fr: 'Observation / retour reçu *',
                  ar: 'الملاحظة أو التغذية الراجعة *',
                })}
                rows={3}
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Textarea
                label={pickText(language, {
                  en: 'Educator reflection',
                  fr: 'Analyse et réflexion',
                  ar: 'التأمل والتحليل المهني',
                })}
                rows={2}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Textarea
                label={pickText(language, {
                  en: 'Improvement decision',
                  fr: 'Décision d’amélioration',
                  ar: 'قرار التحسين',
                })}
                rows={2}
                value={improvementDecision}
                onChange={(e) => setImprovementDecision(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={!selectedProjectId || !observation.trim() || saving}
                startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                {saving
                  ? pickText(language, { en: 'Saving…', fr: 'Enregistrement…', ar: 'جارٍ الحفظ…' })
                  : pickText(language, {
                      en: 'Log Entry',
                      fr: 'Enregistrer la note',
                      ar: 'إضافة السجل',
                    })}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {pickText(language, {
                en: 'Feedback & Reflection Log',
                fr: 'Journal des retours et réflexions',
                ar: 'سجل التغذية الراجعة والتأمل',
              })}
            </h2>
            <Badge variant="neutral" className="tabular-nums">
              {entries.length}
            </Badge>
          </div>

          {entries.length === 0 ? (
            <EmptyState
              icon={<MessageSquareText className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={
                loading
                  ? pickText(language, {
                      en: 'Loading feedback entries…',
                      fr: 'Chargement des retours…',
                      ar: 'جارٍ تحميل السجلات…',
                    })
                  : pickText(language, {
                      en: 'No feedback entries recorded yet',
                      fr: 'Aucun retour consigné',
                      ar: 'لا توجد سجلات تغذية راجعة بعد',
                    })
              }
              description={pickText(language, {
                en: 'Capture post-session observations, learner survey insights, or peer review notes to inform your next revision cycle.',
                fr: 'Consignez vos observations post-séance ou retours de pairs pour préparer votre prochaine itération.',
                ar: 'سجّل ملاحظات ما بعد الجلسة أو نتائج استطلاعات الطلبة لدعم دورة التحسين القادمة.',
              })}
            />
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => {
                const knownSource = isFeedbackSource(entry.source) ? entry.source : null;
                const badgeVariant = knownSource ? SOURCE_BADGE[knownSource] : 'neutral';
                const sourceLabel = knownSource
                  ? pickText(language, SOURCE_LABELS[knownSource])
                  : entry.source || pickText(language, { en: 'Feedback', fr: 'Retour', ar: 'ملاحظة' });
                const sessionRef = entry.targetArea || '';
                const isBusy = mutatingId === entry.id;

                return (
                  <Card key={entry.id}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={badgeVariant}>{sourceLabel}</Badge>
                          {sessionRef && (
                            <span className="text-xs font-medium text-[var(--text-muted)]">
                              {sessionRef}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => void removeEntry(entry.id)}
                          disabled={isBusy}
                          aria-label={pickText(language, {
                            en: 'Delete entry',
                            fr: 'Supprimer',
                            ar: 'حذف السجل',
                          })}
                          className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] disabled:opacity-35 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                        {entry.observation || entry.title}
                      </p>
                      {(entry.reflection || entry.decision) && (
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)] text-xs">
                          <div>
                            <dt className="font-semibold text-[var(--text-muted)]">
                              {pickText(language, { en: 'Reflection', fr: 'Réflexion', ar: 'التأمل' })}
                            </dt>
                            <dd className="text-[var(--text-secondary)] mt-0.5 whitespace-pre-wrap">
                              {entry.reflection || '—'}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[var(--brand-secondary)]">
                              {pickText(language, {
                                en: 'Improvement decision',
                                fr: 'Décision d’amélioration',
                                ar: 'قرار التحسين',
                              })}
                            </dt>
                            <dd className="text-[var(--text-primary)] mt-0.5 whitespace-pre-wrap">
                              {entry.decision || '—'}
                            </dd>
                          </div>
                        </dl>
                      )}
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
