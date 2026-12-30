import { Check, ClipboardCheck, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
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
import { aiApi, designApi, type AssessmentRecord } from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

type AssessmentType = 'diagnostic' | 'formative' | 'summative';

interface AssessmentAiProposal {
  assessments: Array<{
    title: string;
    type: AssessmentType;
    linkedOutcome: string;
    timing: string;
    weightPercent: number;
    instructions: string;
    criteria: string;
  }>;
  alignmentSummary: string;
}

interface RubricAiProposal {
  title: string;
  levels: string[];
  criteria: Array<{
    criterion: string;
    weightPercent: number;
    descriptors: string[];
  }>;
}

type ActiveProposal =
  | { kind: 'assessment'; model: string; data: AssessmentAiProposal }
  | { kind: 'rubric'; model: string; data: RubricAiProposal };

const TYPE_LABELS: Record<AssessmentType, { en: string; fr: string; ar: string }> = {
  diagnostic: { en: 'Diagnostic', fr: 'Diagnostique', ar: 'تشخيصي' },
  formative: { en: 'Formative', fr: 'Formative', ar: 'تكويني' },
  summative: { en: 'Summative', fr: 'Sommative', ar: 'ختامي' },
};

const TYPE_BADGE: Record<AssessmentType, 'navy' | 'teal' | 'gold'> = {
  diagnostic: 'navy',
  formative: 'teal',
  summative: 'gold',
};

function isAssessmentType(value: string): value is AssessmentType {
  return value === 'diagnostic' || value === 'formative' || value === 'summative';
}

function normalizeWeight(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatRubricCriteria(rubric: RubricAiProposal): string {
  const header = `Levels: ${rubric.levels.join(' | ')}`;
  const rows = rubric.criteria.map((c) => {
    const desc = rubric.levels
      .map((lvl, idx) => `${lvl}: ${c.descriptors[idx] ?? '—'}`)
      .join(' ; ');
    return `- ${c.criterion} (${normalizeWeight(c.weightPercent)}%): ${desc}`;
  });
  return [header, ...rows].join('\n');
}

interface AssessmentStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function AssessmentStudioPage({ onNavigate }: AssessmentStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [items, setItems] = useState<AssessmentRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | AssessmentType>('all');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mutatingId, setMutatingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const [type, setType] = useState<AssessmentType>('formative');
  const [title, setTitle] = useState('');
  const [linkedOutcome, setLinkedOutcome] = useState('');
  const [timing, setTiming] = useState('');
  const [weightPercent, setWeightPercent] = useState('0');
  const [criteria, setCriteria] = useState('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editType, setEditType] = useState<AssessmentType>('formative');
  const [editTitle, setEditTitle] = useState('');
  const [editLinkedOutcome, setEditLinkedOutcome] = useState('');
  const [editTiming, setEditTiming] = useState('');
  const [editWeight, setEditWeight] = useState('0');
  const [editCriteria, setEditCriteria] = useState('');

  const [aiLoading, setAiLoading] = useState<'assessment' | 'rubric' | null>(null);
  const [applyingProposal, setApplyingProposal] = useState(false);
  const [proposal, setProposal] = useState<ActiveProposal | null>(null);

  const loadAssessments = useCallback(async () => {
    if (!selectedProjectId) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await designApi.listAssessments(selectedProjectId);
      setItems(res.assessments);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to load assessments.',
              fr: 'Impossible de charger les évaluations.',
              ar: 'تعذّر تحميل التقييمات.',
            }),
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, language]);

  useEffect(() => {
    setEditingId(null);
    setProposal(null);
    void loadAssessments();
  }, [loadAssessments]);

  const visibleItems =
    activeTab === 'all' ? items : items.filter((item) => item.type === activeTab);

  const totalWeight = items.reduce((sum, item) => sum + (item.weightPercent || 0), 0);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId || !title.trim()) return;
    setSaving(true);
    setError('');
    try {
      const res = await designApi.createAssessment(selectedProjectId, {
        type,
        title: title.trim().slice(0, 240),
        linkedOutcome: linkedOutcome.trim(),
        timing: timing.trim(),
        weightPercent: normalizeWeight(Number(weightPercent)),
        criteria: criteria.trim(),
        sortOrder: items.length,
      });
      setItems((prev) => [...prev, res.assessment]);
      setTitle('');
      setLinkedOutcome('');
      setTiming('');
      setWeightPercent('0');
      setCriteria('');
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to save assessment.',
              fr: 'Impossible d’enregistrer l’évaluation.',
              ar: 'تعذّر حفظ التقييم.',
            }),
      );
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: AssessmentRecord) => {
    setEditingId(item.id);
    setEditType(isAssessmentType(item.type) ? item.type : 'formative');
    setEditTitle(item.title);
    setEditLinkedOutcome(item.linkedOutcome);
    setEditTiming(item.timing);
    setEditWeight(String(item.weightPercent ?? 0));
    setEditCriteria(item.criteria);
  };

  const saveEdit = async (id: number) => {
    if (!selectedProjectId || !editTitle.trim()) return;
    setMutatingId(id);
    setError('');
    try {
      const res = await designApi.updateAssessment(selectedProjectId, id, {
        type: editType,
        title: editTitle.trim().slice(0, 240),
        linkedOutcome: editLinkedOutcome.trim(),
        timing: editTiming.trim(),
        weightPercent: normalizeWeight(Number(editWeight)),
        criteria: editCriteria.trim(),
      });
      setItems((prev) => prev.map((x) => (x.id === id ? res.assessment : x)));
      setEditingId(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to update assessment.',
              fr: 'Impossible de mettre à jour l’évaluation.',
              ar: 'تعذّر تحديث التقييم.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const removeAssessment = async (id: number) => {
    if (!selectedProjectId) return;
    setMutatingId(id);
    setError('');
    try {
      await designApi.deleteAssessment(selectedProjectId, id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) setEditingId(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to delete assessment.',
              fr: 'Impossible de supprimer l’évaluation.',
              ar: 'تعذّر حذف التقييم.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const handleGenerateAssessmentAi = async () => {
    if (!selectedProjectId) return;
    setAiLoading('assessment');
    setError('');
    try {
      const prompt = [
        `Design balanced diagnostic, formative, and summative assessments for the project "${selectedProject?.title ?? 'Learning Project'}".`,
        selectedProject?.subject ? `Subject: ${selectedProject.subject}.` : '',
        selectedProject?.targetAudience ? `Target audience: ${selectedProject.targetAudience}.` : '',
        title.trim() ? `Include focus on: "${title.trim()}".` : '',
        linkedOutcome.trim() ? `Link to outcome: "${linkedOutcome.trim()}".` : '',
        items.length > 0
          ? `Existing assessments (${totalWeight}% total weight): ${items.map((a) => `${a.title} (${a.weightPercent}%)`).join('; ')}.`
          : 'Aim for integer weightPercent values summing neatly to 100%.',
      ]
        .filter(Boolean)
        .join(' ');

      const res = await aiApi.generateProposal<AssessmentAiProposal>({
        task: 'assessment',
        projectId: selectedProjectId,
        studio: 'assessment',
        prompt,
        language,
      });
      setProposal({ kind: 'assessment', model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'AI assessment generation is unavailable right now.',
              fr: 'La génération IA est indisponible pour le moment.',
              ar: 'توليد التقييمات بالذكاء الاصطناعي غير متاح حالياً.',
            }),
      );
    } finally {
      setAiLoading(null);
    }
  };

  const handleGenerateRubricAi = async () => {
    if (!selectedProjectId) return;
    setAiLoading('rubric');
    setError('');
    try {
      const prompt = [
        `Create an analytical grading rubric for the project "${selectedProject?.title ?? 'Learning Project'}".`,
        title.trim() ? `Assessment focus: "${title.trim()}".` : '',
        linkedOutcome.trim() ? `Aligned outcome: "${linkedOutcome.trim()}".` : '',
        criteria.trim() ? `Existing criteria notes: "${criteria.trim()}".` : '',
        'Include at least 3 clear proficiency levels and weighted criteria with observable descriptors.',
      ]
        .filter(Boolean)
        .join(' ');

      const res = await aiApi.generateProposal<RubricAiProposal>({
        task: 'rubric',
        projectId: selectedProjectId,
        studio: 'assessment',
        prompt,
        language,
      });
      setProposal({ kind: 'rubric', model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'AI rubric generation is unavailable right now.',
              fr: 'La génération de grille IA est indisponible.',
              ar: 'توليد سلم التقدير غير متاح حالياً.',
            }),
      );
    } finally {
      setAiLoading(null);
    }
  };

  const handleAcceptProposal = async () => {
    if (!selectedProjectId || !proposal) return;
    setApplyingProposal(true);
    setError('');
    try {
      const baseSortOrder = items.length;
      if (proposal.kind === 'assessment') {
        const created: AssessmentRecord[] = [];
        for (let i = 0; i < proposal.data.assessments.length; i += 1) {
          const item = proposal.data.assessments[i];
          const combinedCriteria = [
            item.instructions.trim() ? `Instructions: ${item.instructions.trim()}` : '',
            item.criteria.trim(),
          ]
            .filter(Boolean)
            .join('\n\n');

          const res = await designApi.createAssessment(selectedProjectId, {
            type: item.type,
            title: item.title.trim().slice(0, 240),
            linkedOutcome: item.linkedOutcome.trim(),
            timing: item.timing.trim(),
            weightPercent: normalizeWeight(item.weightPercent),
            criteria: combinedCriteria,
            sortOrder: baseSortOrder + i,
          });
          created.push(res.assessment);
        }
        setItems((prev) => [...prev, ...created]);
      } else {
        const rubric = proposal.data;
        const rubricWeight = rubric.criteria.reduce(
          (sum, c) => sum + normalizeWeight(c.weightPercent),
          0,
        );
        const res = await designApi.createAssessment(selectedProjectId, {
          type,
          title: rubric.title.trim().slice(0, 240),
          linkedOutcome: linkedOutcome.trim(),
          timing: timing.trim(),
          weightPercent: rubricWeight <= 100 ? rubricWeight : 0,
          criteria: formatRubricCriteria(rubric),
          sortOrder: baseSortOrder,
        });
        setItems((prev) => [...prev, res.assessment]);
      }
      setProposal(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to apply AI proposal.',
              fr: 'Impossible d’appliquer la proposition IA.',
              ar: 'تعذّر اعتماد المقترح.',
            }),
      );
    } finally {
      setApplyingProposal(false);
    }
  };

  return (
    <StudioLayout
      studioId="assessment"
      pillar="creation"
      title={t.nav.assessment}
      description={pickText(language, {
        en: 'Plan diagnostic, formative, and summative assessments tied directly to measurable learning outcomes and rubric criteria.',
        fr: 'Planifiez des évaluations diagnostiques, formatives et sommatives alignées sur les acquis et critères de notation.',
        ar: 'خطّط للتقييمات التشخيصية والتكوينية والختامية المرتبطة مباشرةً بمخرجات التعلّم ومعايير التقدير.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
      headerActions={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleGenerateAssessmentAi()}
            disabled={!selectedProjectId || aiLoading !== null || applyingProposal}
            startIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          >
            {aiLoading === 'assessment'
              ? pickText(language, { en: 'Generating…', fr: 'Génération…', ar: 'جارٍ التوليد…' })
              : pickText(language, {
                  en: 'AI Assessments',
                  fr: 'Évaluations IA',
                  ar: 'تقييمات بالذكاء الاصطناعي',
                })}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleGenerateRubricAi()}
            disabled={!selectedProjectId || aiLoading !== null || applyingProposal}
            startIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          >
            {aiLoading === 'rubric'
              ? pickText(language, { en: 'Drafting…', fr: 'Rédaction…', ar: 'جارٍ الصياغة…' })
              : pickText(language, {
                  en: 'AI Rubric',
                  fr: 'Grille IA',
                  ar: 'سلم تقدير بالذكاء الاصطناعي',
                })}
          </Button>
        </>
      }
    >
      <StructureProjectBar
        projects={projects}
        selectedProjectId={selectedProjectId}
        loading={loadingProjects || loading}
        onSelectProject={setSelectedProjectId}
        onRefresh={() => {
          void refreshProjects();
          void loadAssessments();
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

      {proposal && proposal.kind === 'assessment' && (
        <AiProposalPanel
          title={pickText(language, {
            en: `Proposed Assessments (${proposal.data.assessments.length})`,
            fr: `Évaluations proposées (${proposal.data.assessments.length})`,
            ar: `التقييمات المقترحة (${proposal.data.assessments.length})`,
          })}
          model={proposal.model}
          applying={applyingProposal}
          onAccept={() => void handleAcceptProposal()}
          onDiscard={() => setProposal(null)}
          onRegenerate={() => void handleGenerateAssessmentAi()}
        >
          {proposal.data.alignmentSummary && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {proposal.data.alignmentSummary}
            </p>
          )}
          <div className="space-y-2.5">
            {proposal.data.assessments.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={TYPE_BADGE[item.type]}>
                    {pickText(language, TYPE_LABELS[item.type])}
                  </Badge>
                  <Badge variant="neutral" className="tabular-nums">
                    {normalizeWeight(item.weightPercent)}%
                  </Badge>
                  {item.timing && (
                    <span className="text-xs text-[var(--text-muted)]">{item.timing}</span>
                  )}
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </span>
                </div>
                {item.linkedOutcome && (
                  <p className="text-xs font-medium text-[var(--brand-secondary)]">
                    {item.linkedOutcome}
                  </p>
                )}
                <p className="text-xs text-[var(--text-secondary)] whitespace-pre-wrap">
                  {item.criteria}
                </p>
              </div>
            ))}
          </div>
        </AiProposalPanel>
      )}

      {proposal && proposal.kind === 'rubric' && (
        <AiProposalPanel
          title={proposal.data.title}
          model={proposal.model}
          applying={applyingProposal}
          onAccept={() => void handleAcceptProposal()}
          onDiscard={() => setProposal(null)}
          onRegenerate={() => void handleGenerateRubricAi()}
        >
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60">
                  <th className="p-2.5 text-start font-semibold text-[var(--text-primary)]">
                    {pickText(language, { en: 'Criterion', fr: 'Critère', ar: 'المعيار' })}
                  </th>
                  {proposal.data.levels.map((lvl, idx) => (
                    <th
                      key={`${lvl}-${idx}`}
                      className="p-2.5 text-start font-semibold text-[var(--text-primary)]"
                    >
                      {lvl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {proposal.data.criteria.map((c, rIdx) => (
                  <tr
                    key={`${c.criterion}-${rIdx}`}
                    className="border-b last:border-b-0 border-[var(--border-subtle)] align-top"
                  >
                    <td className="p-2.5 font-medium text-[var(--text-primary)]">
                      {c.criterion}{' '}
                      <span className="text-[var(--text-muted)] tabular-nums">
                        ({normalizeWeight(c.weightPercent)}%)
                      </span>
                    </td>
                    {proposal.data.levels.map((_, cIdx) => (
                      <td key={cIdx} className="p-2.5 text-[var(--text-secondary)]">
                        {c.descriptors[cIdx] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AiProposalPanel>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>
              {pickText(language, {
                en: 'Add Assessment Instrument',
                fr: 'Ajouter une évaluation',
                ar: 'إضافة أداة تقييم',
              })}
            </CardTitle>
            <CardDescription>
              {pickText(language, {
                en: 'Distinguish diagnostic baselines, formative feedback checks, and summative grading.',
                fr: 'Distinguez diagnostic initial, suivi formatif et évaluation certificative.',
                ar: 'ميّز بين التقييم التشخيصي المبدئي والتكويني المستمر والختامي النهائي.',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleAdd(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <Select
                    label={pickText(language, { en: 'Category', fr: 'Catégorie', ar: 'التصنيف' })}
                    value={type}
                    onChange={(e) => setType(e.target.value as AssessmentType)}
                    disabled={!selectedProjectId || saving}
                    options={[
                      { value: 'diagnostic', label: pickText(language, TYPE_LABELS.diagnostic) },
                      { value: 'formative', label: pickText(language, TYPE_LABELS.formative) },
                      { value: 'summative', label: pickText(language, TYPE_LABELS.summative) },
                    ]}
                  />
                </div>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  label={pickText(language, { en: 'Weight %', fr: 'Poids %', ar: 'الوزن %' })}
                  value={weightPercent}
                  onChange={(e) => setWeightPercent(e.target.value)}
                  disabled={!selectedProjectId || saving}
                />
              </div>

              <Input
                label={pickText(language, {
                  en: 'Assessment title *',
                  fr: 'Titre de l’évaluation *',
                  ar: 'عنوان التقييم *',
                })}
                placeholder={pickText(language, {
                  en: 'e.g. Week 4 Case Critique Rubric',
                  fr: 'ex. Grille de critique de cas — Semaine 4',
                  ar: 'مثال: سلم تقدير تحليل حالة الأسبوع الرابع',
                })}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Input
                label={pickText(language, {
                  en: 'Linked learning objective',
                  fr: 'Objectif d’apprentissage lié',
                  ar: 'مخرج التعلّم المرتبط',
                })}
                placeholder={pickText(language, {
                  en: 'e.g. LO-01: Evaluate clinical risk',
                  fr: 'ex. LO-01 : Évaluer le risque clinique',
                  ar: 'مثال: LO-01 تقييم المخاطر',
                })}
                value={linkedOutcome}
                onChange={(e) => setLinkedOutcome(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Input
                label={pickText(language, {
                  en: 'Timing / milestone',
                  fr: 'Moment / échéance',
                  ar: 'التوقيت / المرحلة',
                })}
                placeholder={pickText(language, {
                  en: 'e.g. Before Module 1 / Mid-term',
                  fr: 'ex. Avant Module 1 / Mi-parcours',
                  ar: 'مثال: قبل الوحدة الأولى / منتصف الفصل',
                })}
                value={timing}
                onChange={(e) => setTiming(e.target.value)}
                disabled={!selectedProjectId || saving}
              />

              <Textarea
                label={pickText(language, {
                  en: 'Evaluation criteria & feedback plan',
                  fr: 'Critères et modalités de rétroaction',
                  ar: 'معايير التقدير وخطة التغذية الراجعة',
                })}
                rows={3}
                value={criteria}
                onChange={(e) => setCriteria(e.target.value)}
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
                      en: 'Add Assessment',
                      fr: 'Ajouter l’évaluation',
                      ar: 'إضافة التقييم',
                    })}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs
              ariaLabel={pickText(language, {
                en: 'Filter assessments',
                fr: 'Filtrer les évaluations',
                ar: 'تصفية التقييمات',
              })}
              activeId={activeTab}
              onChange={setActiveTab}
              variant="segmented"
              items={[
                {
                  id: 'all',
                  label: `${pickText(language, { en: 'All', fr: 'Tout', ar: 'الكل' })} (${items.length})`,
                },
                { id: 'diagnostic', label: pickText(language, TYPE_LABELS.diagnostic) },
                { id: 'formative', label: pickText(language, TYPE_LABELS.formative) },
                { id: 'summative', label: pickText(language, TYPE_LABELS.summative) },
              ]}
            />
            <Badge
              variant={totalWeight === 100 ? 'success' : totalWeight > 100 ? 'error' : 'neutral'}
              className="tabular-nums"
            >
              {pickText(language, {
                en: `Total weight: ${totalWeight}%`,
                fr: `Poids total : ${totalWeight}%`,
                ar: `إجمالي الوزن: ${totalWeight}%`,
              })}
            </Badge>
          </div>

          {visibleItems.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={
                loading
                  ? pickText(language, {
                      en: 'Loading assessments…',
                      fr: 'Chargement des évaluations…',
                      ar: 'جارٍ تحميل التقييمات…',
                    })
                  : pickText(language, {
                      en: 'No assessments planned yet',
                      fr: 'Aucune évaluation planifiée',
                      ar: 'لم تتم إضافة تقييمات بعد',
                    })
              }
              description={pickText(language, {
                en: 'Add diagnostic, formative, or summative entries, or generate assessments and rubrics with AI.',
                fr: 'Ajoutez des évaluations ou générez des évaluations et grilles avec l’IA.',
                ar: 'أضف التقييمات أو ولّد مقترحات تقييم وسلالم تقدير بالذكاء الاصطناعي.',
              })}
            />
          ) : (
            <div className="space-y-3">
              {visibleItems.map((item) => {
                const isEditing = editingId === item.id;
                const isBusy = mutatingId === item.id;
                const safeType: AssessmentType = isAssessmentType(item.type)
                  ? item.type
                  : 'formative';

                return (
                  <Card key={item.id}>
                    <CardContent className="p-4 space-y-2.5">
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                              <Select
                                label={pickText(language, {
                                  en: 'Category',
                                  fr: 'Catégorie',
                                  ar: 'التصنيف',
                                })}
                                value={editType}
                                onChange={(e) => setEditType(e.target.value as AssessmentType)}
                                disabled={isBusy}
                                options={[
                                  {
                                    value: 'diagnostic',
                                    label: pickText(language, TYPE_LABELS.diagnostic),
                                  },
                                  {
                                    value: 'formative',
                                    label: pickText(language, TYPE_LABELS.formative),
                                  },
                                  {
                                    value: 'summative',
                                    label: pickText(language, TYPE_LABELS.summative),
                                  },
                                ]}
                              />
                            </div>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              label={pickText(language, {
                                en: 'Weight %',
                                fr: 'Poids %',
                                ar: 'الوزن %',
                              })}
                              value={editWeight}
                              onChange={(e) => setEditWeight(e.target.value)}
                              disabled={isBusy}
                            />
                          </div>
                          <Input
                            label={pickText(language, {
                              en: 'Assessment title *',
                              fr: 'Titre *',
                              ar: 'العنوان *',
                            })}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            disabled={isBusy}
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Input
                              label={pickText(language, {
                                en: 'Linked outcome',
                                fr: 'Acquis aligné',
                                ar: 'المخرج المرتبط',
                              })}
                              value={editLinkedOutcome}
                              onChange={(e) => setEditLinkedOutcome(e.target.value)}
                              disabled={isBusy}
                            />
                            <Input
                              label={pickText(language, {
                                en: 'Timing / milestone',
                                fr: 'Moment / échéance',
                                ar: 'التوقيت / المرحلة',
                              })}
                              value={editTiming}
                              onChange={(e) => setEditTiming(e.target.value)}
                              disabled={isBusy}
                            />
                          </div>
                          <Textarea
                            label={pickText(language, {
                              en: 'Evaluation criteria',
                              fr: 'Critères',
                              ar: 'المعايير',
                            })}
                            rows={3}
                            value={editCriteria}
                            onChange={(e) => setEditCriteria(e.target.value)}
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
                                <Badge variant={TYPE_BADGE[safeType]}>
                                  {pickText(language, TYPE_LABELS[safeType])}
                                </Badge>
                                <Badge variant="neutral" className="tabular-nums">
                                  {item.weightPercent}%
                                </Badge>
                                {item.timing && (
                                  <span className="text-xs text-[var(--text-muted)]">
                                    {item.timing}
                                  </span>
                                )}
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
                                  en: 'Edit assessment',
                                  fr: 'Modifier',
                                  ar: 'تعديل التقييم',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void removeAssessment(item.id)}
                                disabled={isBusy}
                                aria-label={pickText(language, {
                                  en: 'Delete assessment',
                                  fr: 'Supprimer',
                                  ar: 'حذف التقييم',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] disabled:opacity-35 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          {item.linkedOutcome && (
                            <p className="text-xs font-medium text-[var(--brand-secondary)]">
                              {pickText(language, {
                                en: 'Aligned outcome:',
                                fr: 'Acquis aligné :',
                                ar: 'المخرج المرتبط:',
                              })}{' '}
                              {item.linkedOutcome}
                            </p>
                          )}
                          {item.criteria && (
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed pt-1 border-t border-[var(--border-subtle)] whitespace-pre-wrap">
                              {item.criteria}
                            </p>
                          )}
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
