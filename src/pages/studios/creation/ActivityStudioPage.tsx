import { Check, Pencil, Plus, Puzzle, Sparkles, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AiProposalPanel } from '../../../components/studios/AiProposalPanel.tsx';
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
  Tabs,
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import { aiApi, designApi, type ActivityRecord } from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

type ActivityCategory =
  | 'classroom'
  | 'group-work'
  | 'discussion'
  | 'problem-solving'
  | 'project'
  | 'practical-task';

interface LearningActivityAiProposal {
  activities: Array<{
    title: string;
    category: string;
    durationMinutes: number;
    instructions: string;
    facilitationNotes: string;
    expectedOutput: string;
    materials: string[];
  }>;
}

const CATEGORY_LABELS: Record<ActivityCategory, { en: string; fr: string; ar: string }> = {
  classroom: { en: 'Classroom activity', fr: 'Activité en classe', ar: 'نشاط صفي' },
  'group-work': { en: 'Group work', fr: 'Travail de groupe', ar: 'عمل جماعي' },
  discussion: { en: 'Discussion', fr: 'Discussion', ar: 'نقاش موجّه' },
  'problem-solving': { en: 'Problem-solving', fr: 'Résolution de problème', ar: 'حل مشكلات' },
  project: { en: 'Project', fr: 'Projet', ar: 'مشروع' },
  'practical-task': { en: 'Practical task', fr: 'Tâche pratique', ar: 'مهمة تطبيقية' },
};

const KNOWN_CATEGORIES = Object.keys(CATEGORY_LABELS) as ActivityCategory[];

function isKnownCategory(value: string): value is ActivityCategory {
  return (KNOWN_CATEGORIES as string[]).includes(value);
}

function getCategoryLabel(category: string, language: 'en' | 'fr' | 'ar'): string {
  if (isKnownCategory(category)) {
    return pickText(language, CATEGORY_LABELS[category]);
  }
  return category || pickText(language, { en: 'Activity', fr: 'Activité', ar: 'نشاط' });
}

function clampDuration(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(10000, Math.round(raw)));
}

interface ActivityStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function ActivityStudioPage({ onNavigate }: ActivityStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [filter, setFilter] = useState<'all' | ActivityCategory>('all');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mutatingId, setMutatingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const [category, setCategory] = useState<ActivityCategory>('classroom');
  const [title, setTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('25');
  const [instructions, setInstructions] = useState('');
  const [facilitationNotes, setFacilitationNotes] = useState('');
  const [expectedOutput, setExpectedOutput] = useState('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editCategory, setEditCategory] = useState<string>('classroom');
  const [editTitle, setEditTitle] = useState('');
  const [editDuration, setEditDuration] = useState('25');
  const [editInstructions, setEditInstructions] = useState('');
  const [editFacilitation, setEditFacilitation] = useState('');
  const [editExpectedOutput, setEditExpectedOutput] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [applyingProposal, setApplyingProposal] = useState(false);
  const [proposal, setProposal] = useState<{
    model: string;
    data: LearningActivityAiProposal;
  } | null>(null);

  const loadActivities = useCallback(async () => {
    if (!selectedProjectId) {
      setActivities([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await designApi.listActivities(selectedProjectId);
      setActivities(res.activities);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to load learning activities.',
              fr: 'Impossible de charger les activités.',
              ar: 'تعذّر تحميل الأنشطة التعليمية.',
            }),
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, language]);

  useEffect(() => {
    setEditingId(null);
    setProposal(null);
    void loadActivities();
  }, [loadActivities]);

  const visibleActivities =
    filter === 'all' ? activities : activities.filter((a) => a.category === filter);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId || !title.trim()) return;
    setSaving(true);
    setError('');
    try {
      const res = await designApi.createActivity(selectedProjectId, {
        category,
        title: title.trim().slice(0, 240),
        durationMinutes: clampDuration(Number(durationMinutes)),
        instructions: instructions.trim(),
        facilitationNotes: facilitationNotes.trim(),
        expectedOutput: expectedOutput.trim(),
        sortOrder: activities.length,
      });
      setActivities((prev) => [...prev, res.activity]);
      setTitle('');
      setDurationMinutes('25');
      setInstructions('');
      setFacilitationNotes('');
      setExpectedOutput('');
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to save learning activity.',
              fr: 'Impossible d’enregistrer l’activité.',
              ar: 'تعذّر حفظ النشاط التعليمي.',
            }),
      );
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: ActivityRecord) => {
    setEditingId(item.id);
    setEditCategory(item.category || 'classroom');
    setEditTitle(item.title);
    setEditDuration(String(item.durationMinutes));
    setEditInstructions(item.instructions);
    setEditFacilitation(item.facilitationNotes);
    setEditExpectedOutput(item.expectedOutput);
  };

  const saveEdit = async (id: number) => {
    if (!selectedProjectId || !editTitle.trim()) return;
    setMutatingId(id);
    setError('');
    try {
      const res = await designApi.updateActivity(selectedProjectId, id, {
        category: editCategory.trim() || 'classroom',
        title: editTitle.trim().slice(0, 240),
        durationMinutes: clampDuration(Number(editDuration)),
        instructions: editInstructions.trim(),
        facilitationNotes: editFacilitation.trim(),
        expectedOutput: editExpectedOutput.trim(),
      });
      setActivities((prev) => prev.map((a) => (a.id === id ? res.activity : a)));
      setEditingId(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to update activity.',
              fr: 'Impossible de mettre à jour l’activité.',
              ar: 'تعذّر تحديث النشاط.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const removeActivity = async (id: number) => {
    if (!selectedProjectId) return;
    setMutatingId(id);
    setError('');
    try {
      await designApi.deleteActivity(selectedProjectId, id);
      setActivities((prev) => prev.filter((a) => a.id !== id));
      if (editingId === id) setEditingId(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to delete activity.',
              fr: 'Impossible de supprimer l’activité.',
              ar: 'تعذّر حذف النشاط.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const handleGenerateAi = async () => {
    if (!selectedProjectId) return;
    setAiLoading(true);
    setError('');
    try {
      const prompt = [
        `Design purposeful learning activities for the project "${selectedProject?.title ?? 'Learning Project'}".`,
        selectedProject?.subject ? `Subject: ${selectedProject.subject}.` : '',
        selectedProject?.targetAudience ? `Target audience: ${selectedProject.targetAudience}.` : '',
        `Preferred focus category: ${category}.`,
        title.trim() ? `Specific activity idea: "${title.trim()}".` : '',
        activities.length > 0
          ? `Existing activities: ${activities.map((a) => a.title).join('; ')}.`
          : '',
        'Use standard category slugs where suitable (classroom, group-work, discussion, problem-solving, project, practical-task).',
      ]
        .filter(Boolean)
        .join(' ');

      const res = await aiApi.generateProposal<LearningActivityAiProposal>({
        task: 'learning-activity',
        projectId: selectedProjectId,
        studio: 'activity',
        prompt,
        language,
      });
      setProposal({ model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'AI activity generation is unavailable right now.',
              fr: 'La génération IA est indisponible pour le moment.',
              ar: 'توليد الأنشطة بالذكاء الاصطناعي غير متاح حالياً.',
            }),
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptProposal = async () => {
    if (!selectedProjectId || !proposal) return;
    setApplyingProposal(true);
    setError('');
    try {
      const baseSortOrder = activities.length;
      const created: ActivityRecord[] = [];
      for (let i = 0; i < proposal.data.activities.length; i += 1) {
        const item = proposal.data.activities[i];
        const materialsNote =
          item.materials.length > 0 ? `\nMaterials: ${item.materials.join(', ')}` : '';
        const res = await designApi.createActivity(selectedProjectId, {
          category: item.category.trim().slice(0, 120) || 'classroom',
          title: item.title.trim().slice(0, 240),
          durationMinutes: clampDuration(item.durationMinutes),
          instructions: item.instructions.trim(),
          facilitationNotes: `${item.facilitationNotes.trim()}${materialsNote}`.trim(),
          expectedOutput: item.expectedOutput.trim(),
          sortOrder: baseSortOrder + i,
        });
        created.push(res.activity);
      }
      setActivities((prev) => [...prev, ...created]);
      setProposal(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to apply AI activity proposal.',
              fr: 'Impossible d’appliquer la proposition IA.',
              ar: 'تعذّر اعتماد مقترح الأنشطة.',
            }),
      );
    } finally {
      setApplyingProposal(false);
    }
  };

  return (
    <StudioLayout
      studioId="activity"
      pillar="creation"
      title={t.nav.activity}
      description={pickText(language, {
        en: 'Design purposeful classroom activities, group work, discussions, problem-solving tasks, projects, and practical exercises.',
        fr: 'Concevez activités en classe, travaux de groupe, discussions, résolutions de problèmes, projets et tâches pratiques.',
        ar: 'صمّم أنشطة صفية وعمل جماعي ونقاشات وحل مشكلات ومشاريع ومهام تطبيقية ذات أهداف واضحة.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
      headerActions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void handleGenerateAi()}
          disabled={!selectedProjectId || aiLoading || applyingProposal}
          startIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
        >
          {aiLoading
            ? pickText(language, { en: 'Generating…', fr: 'Génération…', ar: 'جارٍ التوليد…' })
            : pickText(language, {
                en: 'Generate with AI',
                fr: 'Générer avec l’IA',
                ar: 'توليد بالذكاء الاصطناعي',
              })}
        </Button>
      }
    >
      <StructureProjectBar
        projects={projects}
        selectedProjectId={selectedProjectId}
        loading={loadingProjects || loading}
        onSelectProject={setSelectedProjectId}
        onRefresh={() => {
          void refreshProjects();
          void loadActivities();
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

      {proposal && (
        <AiProposalPanel
          title={pickText(language, {
            en: `Proposed Learning Activities (${proposal.data.activities.length})`,
            fr: `Activités proposées (${proposal.data.activities.length})`,
            ar: `الأنشطة التعليمية المقترحة (${proposal.data.activities.length})`,
          })}
          model={proposal.model}
          applying={applyingProposal}
          onAccept={() => void handleAcceptProposal()}
          onDiscard={() => setProposal(null)}
          onRegenerate={() => void handleGenerateAi()}
        >
          <div className="space-y-2.5">
            {proposal.data.activities.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="teal">{getCategoryLabel(item.category, language)}</Badge>
                  <Badge variant="neutral" className="tabular-nums">
                    {item.durationMinutes} min
                  </Badge>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.instructions}
                </p>
                {item.expectedOutput && (
                  <p className="text-xs text-[var(--text-muted)]">
                    <span className="font-semibold">
                      {pickText(language, {
                        en: 'Deliverable:',
                        fr: 'Livrable :',
                        ar: 'المخرج:',
                      })}{' '}
                    </span>
                    {item.expectedOutput}
                  </p>
                )}
              </div>
            ))}
          </div>
        </AiProposalPanel>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>
              {pickText(language, {
                en: 'Create Learning Activity',
                fr: 'Créer une activité',
                ar: 'إنشاء نشاط تعليمي',
              })}
            </CardTitle>
            <CardDescription>
              {pickText(language, {
                en: 'Specify timing, learner instructions, facilitation cues, and deliverable.',
                fr: 'Définissez durée, consignes apprenant, repères d’animation et livrable.',
                ar: 'حدّد الزمن وتعليمات المتعلّم وإرشادات التيسير والمخرج المطلوب.',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleAdd(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <Select
                    label={pickText(language, {
                      en: 'Activity type',
                      fr: 'Type d’activité',
                      ar: 'نوع النشاط',
                    })}
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                    disabled={!selectedProjectId || saving}
                    options={KNOWN_CATEGORIES.map((key) => ({
                      value: key,
                      label: pickText(language, CATEGORY_LABELS[key]),
                    }))}
                  />
                </div>
                <Input
                  type="number"
                  min={0}
                  max={10000}
                  label={pickText(language, {
                    en: 'Minutes',
                    fr: 'Minutes',
                    ar: 'دقائق',
                  })}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  disabled={!selectedProjectId || saving}
                />
              </div>

              <Input
                label={pickText(language, {
                  en: 'Activity title *',
                  fr: 'Titre de l’activité *',
                  ar: 'عنوان النشاط *',
                })}
                placeholder={pickText(language, {
                  en: 'e.g. Diagnostic Case Roundtable',
                  fr: 'ex. Table ronde d’analyse de cas',
                  ar: 'مثال: حلقة نقاش لتحليل حالة عملية',
                })}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Textarea
                label={pickText(language, {
                  en: 'Learner instructions',
                  fr: 'Consignes pour les apprenants',
                  ar: 'تعليمات المتعلّمين',
                })}
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Textarea
                label={pickText(language, {
                  en: 'Facilitation & debrief notes',
                  fr: 'Animation et débriefing',
                  ar: 'ملاحظات التيسير والنقاش الختامي',
                })}
                rows={2}
                value={facilitationNotes}
                onChange={(e) => setFacilitationNotes(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Input
                label={pickText(language, {
                  en: 'Expected output / deliverable',
                  fr: 'Production attendue / livrable',
                  ar: 'المخرج المتوقع',
                })}
                value={expectedOutput}
                onChange={(e) => setExpectedOutput(e.target.value)}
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
                      en: 'Add Activity',
                      fr: 'Ajouter l’activité',
                      ar: 'إضافة النشاط',
                    })}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <Tabs
            ariaLabel={pickText(language, {
              en: 'Filter activities',
              fr: 'Filtrer les activités',
              ar: 'تصفية الأنشطة',
            })}
            activeId={filter}
            onChange={setFilter}
            variant="segmented"
            items={[
              {
                id: 'all',
                label: `${pickText(language, { en: 'All', fr: 'Tout', ar: 'الكل' })} (${activities.length})`,
              },
              ...KNOWN_CATEGORIES.map((key) => ({
                id: key,
                label: pickText(language, CATEGORY_LABELS[key]),
              })),
            ]}
          />

          {visibleActivities.length === 0 ? (
            <EmptyState
              icon={<Puzzle className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={
                loading
                  ? pickText(language, {
                      en: 'Loading activities…',
                      fr: 'Chargement des activités…',
                      ar: 'جارٍ تحميل الأنشطة…',
                    })
                  : pickText(language, {
                      en: 'No activities in this view',
                      fr: 'Aucune activité dans cette vue',
                      ar: 'لا توجد أنشطة في هذا التصنيف',
                    })
              }
              description={pickText(language, {
                en: 'Add classroom exercises, group work, discussions, problem-solving tasks, projects, or practical tasks, or generate a proposal with AI.',
                fr: 'Ajoutez des activités à l’aide du formulaire ou générez une proposition avec l’IA.',
                ar: 'استخدم النموذج الجانبي لإضافة الأنشطة أو توليد مقترح بالذكاء الاصطناعي.',
              })}
            />
          ) : (
            <div className="space-y-3">
              {visibleActivities.map((item) => {
                const isEditing = editingId === item.id;
                const isBusy = mutatingId === item.id;

                return (
                  <Card key={item.id}>
                    <CardContent className="p-4 space-y-3">
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                              <Select
                                label={pickText(language, {
                                  en: 'Activity type',
                                  fr: 'Type d’activité',
                                  ar: 'نوع النشاط',
                                })}
                                value={isKnownCategory(editCategory) ? editCategory : 'classroom'}
                                onChange={(e) => setEditCategory(e.target.value)}
                                disabled={isBusy}
                                options={KNOWN_CATEGORIES.map((key) => ({
                                  value: key,
                                  label: pickText(language, CATEGORY_LABELS[key]),
                                }))}
                              />
                            </div>
                            <Input
                              type="number"
                              min={0}
                              max={10000}
                              label={pickText(language, { en: 'Minutes', fr: 'Minutes', ar: 'دقائق' })}
                              value={editDuration}
                              onChange={(e) => setEditDuration(e.target.value)}
                              disabled={isBusy}
                            />
                          </div>
                          <Input
                            label={pickText(language, {
                              en: 'Activity title *',
                              fr: 'Titre *',
                              ar: 'العنوان *',
                            })}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            disabled={isBusy}
                          />
                          <Textarea
                            label={pickText(language, {
                              en: 'Learner instructions',
                              fr: 'Consignes',
                              ar: 'التعليمات',
                            })}
                            rows={2}
                            value={editInstructions}
                            onChange={(e) => setEditInstructions(e.target.value)}
                            disabled={isBusy}
                          />
                          <Textarea
                            label={pickText(language, {
                              en: 'Facilitation & debrief notes',
                              fr: 'Animation et débriefing',
                              ar: 'ملاحظات التيسير',
                            })}
                            rows={2}
                            value={editFacilitation}
                            onChange={(e) => setEditFacilitation(e.target.value)}
                            disabled={isBusy}
                          />
                          <Input
                            label={pickText(language, {
                              en: 'Expected output',
                              fr: 'Livrable',
                              ar: 'المخرج المطلوب',
                            })}
                            value={editExpectedOutput}
                            onChange={(e) => setEditExpectedOutput(e.target.value)}
                            disabled={isBusy}
                          />
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingId(null)}
                              disabled={isBusy}
                              startIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                            >
                              {pickText(language, { en: 'Cancel', fr: 'Annuler', ar: 'إلغاء' })}
                            </Button>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => void saveEdit(item.id)}
                              disabled={isBusy || !editTitle.trim()}
                              startIcon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
                            >
                              {pickText(language, { en: 'Save', fr: 'Enregistrer', ar: 'حفظ' })}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="teal">
                                  {getCategoryLabel(item.category, language)}
                                </Badge>
                                <Badge variant="neutral" className="tabular-nums">
                                  {item.durationMinutes} min
                                </Badge>
                              </div>
                              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                                {item.title}
                              </h3>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                disabled={isBusy}
                                aria-label={pickText(language, {
                                  en: 'Edit activity',
                                  fr: 'Modifier',
                                  ar: 'تعديل النشاط',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void removeActivity(item.id)}
                                disabled={isBusy}
                                aria-label={pickText(language, {
                                  en: 'Delete activity',
                                  fr: 'Supprimer',
                                  ar: 'حذف النشاط',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] disabled:opacity-35 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          {item.instructions && (
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                              {item.instructions}
                            </p>
                          )}
                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
                            <div>
                              <dt className="font-semibold text-[var(--text-muted)]">
                                {pickText(language, {
                                  en: 'Facilitation',
                                  fr: 'Animation',
                                  ar: 'التيسير',
                                })}
                              </dt>
                              <dd className="text-[var(--text-secondary)] whitespace-pre-wrap">
                                {item.facilitationNotes || '—'}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-semibold text-[var(--text-muted)]">
                                {pickText(language, {
                                  en: 'Deliverable',
                                  fr: 'Livrable',
                                  ar: 'المخرج المطلوب',
                                })}
                              </dt>
                              <dd className="text-[var(--text-secondary)]">
                                {item.expectedOutput || '—'}
                              </dd>
                            </div>
                          </dl>
                        </>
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
