import { CheckCircle2, RotateCcw, Save, Sparkles } from 'lucide-react';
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
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  aiApi,
  designApi,
  designEngineApi,
  type NeedsEvaluationResult,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

interface NeedsAnalysisDraft {
  learnerProfile: string;
  priorKnowledge: string;
  learningGaps: string;
  requiredCompetencies: string;
  learningContext: string;
  constraints: string;
  availableResources: string;
}

const EMPTY_DRAFT: NeedsAnalysisDraft = {
  learnerProfile: '',
  priorKnowledge: '',
  learningGaps: '',
  requiredCompetencies: '',
  learningContext: '',
  constraints: '',
  availableResources: '',
};

interface NeedsAiProposal {
  learnerProfile: string;
  priorKnowledge: string;
  learningGaps: string;
  learningContext: string;
  constraints: string;
  availableResources: string;
  keyAssumptionsToVerify: string[];
}

interface NeedsAnalysisStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function NeedsAnalysisStudioPage({ onNavigate }: NeedsAnalysisStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [draft, setDraft] = useState<NeedsAnalysisDraft>(EMPTY_DRAFT);
  const [evaluation, setEvaluation] = useState<NeedsEvaluationResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [proposal, setProposal] = useState<{ model: string; data: NeedsAiProposal } | null>(null);

  const loadNeeds = useCallback(async () => {
    if (!selectedProjectId) {
      setDraft(EMPTY_DRAFT);
      setEvaluation(null);
      return;
    }
    setError('');
    try {
      const res = await designApi.getNeedsAnalysis(selectedProjectId);
      const record = res.needsAnalysis;
      const meta = selectedProject?.needsAnalysisData ?? {};
      setDraft({
        learnerProfile: record?.learnerProfile ?? '',
        priorKnowledge: record?.priorKnowledge ?? '',
        learningGaps: record?.learningGaps ?? '',
        requiredCompetencies: String(meta.requiredCompetencies ?? ''),
        learningContext: record?.learningContext ?? selectedProject?.educationalContext ?? '',
        constraints: record?.constraints ?? selectedProject?.learningConstraints ?? '',
        availableResources:
          record?.availableResources ?? selectedProject?.availableResources ?? '',
      });
      setLastSavedAt(record?.updatedAt ? new Date(record.updatedAt) : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load needs analysis.');
    }
  }, [selectedProjectId, selectedProject]);

  useEffect(() => {
    void loadNeeds();
  }, [loadNeeds]);

  const sections: Array<{
    key: keyof NeedsAnalysisDraft;
    label: { en: string; fr: string; ar: string };
    hint: { en: string; fr: string; ar: string };
  }> = [
    {
      key: 'learnerProfile',
      label: { en: 'Learner characteristics', fr: 'Caractéristiques des apprenants', ar: 'خصائص المتعلّمين' },
      hint: {
        en: 'Demographics, motivation, language profile, accessibility needs, and study habits.',
        fr: 'Profil, motivation, niveau linguistique, accessibilité et habitudes d’étude.',
        ar: 'خصائص المتعلّمين ودوافعهم ومستواهم اللغوي واحتياجات إمكانية الوصول.',
      },
    },
    {
      key: 'priorKnowledge',
      label: { en: 'Prior knowledge', fr: 'Connaissances préalables', ar: 'المعارف السابقة' },
      hint: {
        en: 'Foundational concepts, skills, or lived experience learners already bring.',
        fr: 'Notions de base, compétences ou expériences déjà acquises.',
        ar: 'المفاهيم الأساسية أو المهارات أو الخبرات السابقة لدى المتعلّمين.',
      },
    },
    {
      key: 'learningGaps',
      label: { en: 'Learning gaps', fr: 'Écarts d’apprentissage', ar: 'فجوات التعلّم' },
      hint: {
        en: 'Specific discrepancy between current capability and desired performance.',
        fr: 'Écart précis entre la capacité actuelle et la performance attendue.',
        ar: 'الفرق المحدد بين الأداء الحالي والأداء المستهدف.',
      },
    },
    {
      key: 'requiredCompetencies',
      label: { en: 'Required competencies', fr: 'Compétences requises', ar: 'الكفايات المطلوبة' },
      hint: {
        en: 'Concrete competencies learners must demonstrate to close the identified gaps.',
        fr: 'Compétences concrètes à démontrer pour combler les écarts identifiés.',
        ar: 'الكفايات العملية الواجب إتقانها لسدّ الفجوات المحددة.',
      },
    },
    {
      key: 'constraints',
      label: { en: 'Contextual constraints', fr: 'Contraintes contextuelles', ar: 'القيود السياقية' },
      hint: {
        en: 'Time budget, technology access, connectivity, budget, or room limitations.',
        fr: 'Temps disponible, accès numérique, connectivité, budget ou locaux.',
        ar: 'الزمن المتاح والتقنية والاتصال والميزانية وإمكانيات القاعات.',
      },
    },
    {
      key: 'availableResources',
      label: { en: 'Available resources', fr: 'Ressources disponibles', ar: 'الموارد المتاحة' },
      hint: {
        en: 'Teaching assistants, labs, datasets, licensed software, LMS tools, and readings.',
        fr: 'Assistants, laboratoires, jeux de données, logiciels, LMS et bibliographie.',
        ar: 'المساعدون والمختبرات والبيانات والبرمجيات وأنظمة إدارة التعلّم والمراجع.',
      },
    },
  ];

  const completedSections = sections.filter((s) => draft[s.key].trim().length > 0).length;

  const handleEvaluate = async () => {
    if (!selectedProjectId) return;
    setEvaluating(true);
    setError('');
    try {
      const res = await designEngineApi.evaluateNeeds(selectedProjectId, draft);
      setEvaluation(res.evaluation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate needs analysis.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId) return;
    setSaving(true);
    setError('');
    try {
      const res = await designEngineApi.saveNeeds(selectedProjectId, draft);
      setEvaluation(res.evaluation);
      setLastSavedAt(new Date());
      await refreshProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save needs analysis.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateProposal = async () => {
    if (!selectedProjectId) return;
    setAiLoading(true);
    setError('');
    try {
      const res = await aiApi.generateProposal<NeedsAiProposal>({
        task: 'needs-analysis',
        projectId: selectedProjectId,
        studio: 'needs-analysis',
        language,
        prompt: `Propose a structured instructional needs analysis based on this project context and existing draft notes:\nPrior knowledge: ${draft.priorKnowledge}\nGaps: ${draft.learningGaps}\nConstraints: ${draft.constraints}`,
      });
      setProposal({ model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI needs proposal failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptProposal = () => {
    if (!proposal) return;
    setDraft((prev) => ({
      ...prev,
      learnerProfile: proposal.data.learnerProfile,
      priorKnowledge: proposal.data.priorKnowledge,
      learningGaps: proposal.data.learningGaps,
      learningContext: proposal.data.learningContext,
      constraints: proposal.data.constraints,
      availableResources: proposal.data.availableResources,
    }));
    setProposal(null);
  };

  return (
    <StudioLayout
      studioId="needs-analysis"
      pillar="structure"
      title={t.nav['needs-analysis']}
      description={pickText(language, {
        en: 'Capture learner characteristics, prior knowledge, learning gaps, required competencies, constraints, and available resources.',
        fr: 'Documentez les caractéristiques des apprenants, prérequis, écarts, compétences requises, contraintes et ressources.',
        ar: 'وثّق خصائص المتعلّمين ومعارفهم السابقة وفجوات التعلّم والكفايات المطلوبة والقيود والموارد المتاحة.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
      headerActions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void handleGenerateProposal()}
          disabled={!selectedProjectId || aiLoading}
          startIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
        >
          {aiLoading
            ? pickText(language, { en: 'Drafting...', fr: 'Rédaction…', ar: 'جارٍ الإعداد...' })
            : pickText(language, {
                en: 'AI Needs Proposal',
                fr: 'Proposition IA',
                ar: 'مقترح ذكاء اصطناعي',
              })}
        </Button>
      }
    >
      <div className="space-y-6">
        <StructureProjectBar
          projects={projects}
          selectedProjectId={selectedProjectId}
          loading={loadingProjects}
          onSelectProject={setSelectedProjectId}
          onRefresh={() => void loadNeeds()}
          onGoToProjects={() => onNavigate('projects')}
          validationStatus={evaluation?.status}
        />

        {error && (
          <Alert
            variant="error"
            title={pickText(language, { en: 'Error', fr: 'Erreur', ar: 'خطأ' })}
            onDismiss={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {proposal && (
          <AiProposalPanel
            title={pickText(language, {
              en: 'Proposed Needs Analysis',
              fr: 'Proposition d’analyse des besoins',
              ar: 'مقترح تحليل الاحتياجات',
            })}
            model={proposal.model}
            onAccept={handleAcceptProposal}
            onDiscard={() => setProposal(null)}
            onRegenerate={() => void handleGenerateProposal()}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1">
                <p className="font-semibold text-[var(--text-primary)]">Learner Profile</p>
                <p className="text-[var(--text-secondary)]">{proposal.data.learnerProfile}</p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1">
                <p className="font-semibold text-[var(--text-primary)]">Learning Gaps</p>
                <p className="text-[var(--text-secondary)]">{proposal.data.learningGaps}</p>
              </div>
            </div>
            {proposal.data.keyAssumptionsToVerify.length > 0 && (
              <div className="text-xs text-[var(--text-muted)] space-y-1">
                <p className="font-semibold">
                  {pickText(language, {
                    en: 'Assumptions to verify with learners:',
                    fr: 'Hypothèses à vérifier :',
                    ar: 'افتراضات يجب التحقق منها:',
                  })}
                </p>
                <ul className="list-disc ps-4 space-y-0.5">
                  {proposal.data.keyAssumptionsToVerify.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </AiProposalPanel>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)] tabular-nums">
              <span>
                {pickText(language, {
                  en: `Completed areas: ${completedSections} / ${sections.length}`,
                  fr: `Axes renseignés : ${completedSections} / ${sections.length}`,
                  ar: `المحاور المكتملة: ${completedSections} / ${sections.length}`,
                })}
              </span>
              {evaluation && (
                <Badge variant={evaluation.status === 'ready' ? 'success' : 'warning'}>
                  {evaluation.completenessScore}%
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void loadNeeds()}
                startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              >
                {pickText(language, { en: 'Revert', fr: 'Rétablir', ar: 'تراجع' })}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleEvaluate()}
                disabled={!selectedProjectId || evaluating}
                startIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              >
                {evaluating
                  ? pickText(language, { en: 'Checking...', fr: 'Vérification…', ar: 'جارٍ الفحص...' })
                  : pickText(language, { en: 'Run Check', fr: 'Vérifier', ar: 'فحص التحليل' })}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!selectedProjectId || saving}
                startIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              >
                {saving
                  ? pickText(language, { en: 'Saving...', fr: 'Enregistrement…', ar: 'جارٍ الحفظ...' })
                  : pickText(language, {
                      en: 'Approve & Save',
                      fr: 'Valider et enregistrer',
                      ar: 'اعتماد وحفظ',
                    })}
              </Button>
            </div>
          </div>

          {evaluation && evaluation.recommendations.length > 0 && (
            <Alert
              variant={evaluation.status === 'ready' ? 'info' : 'warning'}
              title={pickText(language, {
                en: 'Needs Analysis Diagnostic',
                fr: 'Diagnostic de l’analyse des besoins',
                ar: 'نتائج تشخيص تحليل الاحتياجات',
              })}
            >
              <ul className="list-disc ps-4 text-xs space-y-0.5">
                {evaluation.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sections.map((section) => (
              <Card key={section.key}>
                <CardHeader>
                  <CardTitle>{pickText(language, section.label)}</CardTitle>
                  <CardDescription>{pickText(language, section.hint)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    aria-label={pickText(language, section.label)}
                    rows={4}
                    value={draft[section.key]}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [section.key]: e.target.value }))
                    }
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </form>
      </div>
    </StudioLayout>
  );
}
