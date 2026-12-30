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
  Input,
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  aiApi,
  designEngineApi,
  type ConceptEvaluationResult,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

interface ConceptDraft {
  subject: string;
  targetLearners: string;
  learningContext: string;
  learningProblem: string;
  intendedTransformation: string;
  deliveryConstraints: string;
  scopeBoundaries: string;
  evidenceOrTriggers: string;
}

const EMPTY_CONCEPT: ConceptDraft = {
  subject: '',
  targetLearners: '',
  learningContext: '',
  learningProblem: '',
  intendedTransformation: '',
  deliveryConstraints: '',
  scopeBoundaries: '',
  evidenceOrTriggers: '',
};

interface InstructionalDesignProposal {
  summary: string;
  recommendations: Array<{ area: string; suggestion: string; rationale: string }>;
  nextSteps: string[];
}

interface ConceptStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function ConceptStudioPage({ onNavigate }: ConceptStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [draft, setDraft] = useState<ConceptDraft>(EMPTY_CONCEPT);
  const [evaluation, setEvaluation] = useState<ConceptEvaluationResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [proposal, setProposal] = useState<{
    model: string;
    data: InstructionalDesignProposal;
  } | null>(null);

  const hydrateFromProject = useCallback(() => {
    if (!selectedProject) {
      setDraft(EMPTY_CONCEPT);
      setEvaluation(null);
      return;
    }
    const cd = selectedProject.conceptData ?? {};
    setDraft({
      subject: String(cd.subject ?? selectedProject.subject ?? ''),
      targetLearners: String(cd.targetLearners ?? selectedProject.targetAudience ?? ''),
      learningContext: String(cd.learningContext ?? selectedProject.educationalContext ?? ''),
      learningProblem: String(cd.learningProblem ?? ''),
      intendedTransformation: String(cd.intendedTransformation ?? ''),
      deliveryConstraints: String(
        cd.deliveryConstraints ?? selectedProject.learningConstraints ?? '',
      ),
      scopeBoundaries: String(cd.scopeBoundaries ?? ''),
      evidenceOrTriggers: String(cd.evidenceOrTriggers ?? ''),
    });
    if (typeof cd.approvedAt === 'string') {
      const parsed = new Date(cd.approvedAt);
      if (!Number.isNaN(parsed.getTime())) setLastSavedAt(parsed);
    } else {
      setLastSavedAt(null);
    }
  }, [selectedProject]);

  useEffect(() => {
    hydrateFromProject();
  }, [hydrateFromProject]);

  const handleChange = (field: keyof ConceptDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleEvaluate = async () => {
    if (!selectedProjectId) return;
    setEvaluating(true);
    setError('');
    try {
      const res = await designEngineApi.evaluateConcept(selectedProjectId, draft);
      setEvaluation(res.evaluation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate concept analysis.');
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
      const res = await designEngineApi.saveConcept(selectedProjectId, draft);
      setEvaluation(res.evaluation);
      setLastSavedAt(new Date());
      await refreshProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save concept analysis.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateProposal = async () => {
    if (!selectedProjectId) return;
    setAiLoading(true);
    setError('');
    try {
      const prompt = [
        'Critique and strengthen this concept analysis draft for an instructional design project.',
        `Subject: ${draft.subject || 'Not set'}`,
        `Target learners: ${draft.targetLearners || 'Not set'}`,
        `Learning context: ${draft.learningContext || 'Not set'}`,
        `Learning problem: ${draft.learningProblem || 'Not set'}`,
        `Intended transformation: ${draft.intendedTransformation || 'Not set'}`,
        `Delivery constraints: ${draft.deliveryConstraints || 'Not set'}`,
      ].join('\n');

      const res = await aiApi.generateProposal<InstructionalDesignProposal>({
        task: 'instructional-design',
        projectId: selectedProjectId,
        studio: 'concept',
        language,
        prompt,
      });
      setProposal({ model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI proposal request failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptProposal = () => {
    if (!proposal) return;
    const summaryText = proposal.data.summary.trim();
    const recNotes = proposal.data.recommendations
      .map((r) => `• ${r.area}: ${r.suggestion}`)
      .join('\n');
    setDraft((prev) => ({
      ...prev,
      learningProblem: prev.learningProblem.trim() ? prev.learningProblem : summaryText,
      evidenceOrTriggers: prev.evidenceOrTriggers.trim()
        ? `${prev.evidenceOrTriggers.trim()}\n\n${recNotes}`
        : recNotes,
    }));
    setProposal(null);
  };

  const filledCoreCount = [
    draft.subject,
    draft.targetLearners,
    draft.learningContext,
    draft.learningProblem,
    draft.intendedTransformation,
    draft.deliveryConstraints,
  ].filter((v) => v.trim().length > 0).length;

  return (
    <StudioLayout
      studioId="concept"
      pillar="structure"
      title={t.nav.concept}
      description={pickText(language, {
        en: 'Analyse the learning problem, intended transformation, subject, target learners, context, and delivery constraints before designing modules.',
        fr: 'Analysez le problème d’apprentissage, la transformation visée, la discipline, les apprenants, le contexte et les contraintes.',
        ar: 'حلّل مشكلة التعلّم والتحوّل المنشود والتخصص والفئة المستهدفة والسياق وقيود التقديم قبل تصميم الوحدات.',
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
            ? pickText(language, { en: 'Analyzing...', fr: 'Analyse…', ar: 'جارٍ التحليل...' })
            : pickText(language, {
                en: 'AI Concept Proposal',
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
          onRefresh={() => void refreshProjects()}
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
              en: 'Concept Analysis Critique & Suggestions',
              fr: 'Critique et suggestions de cadrage',
              ar: 'مراجعة ومقترحات تحليل المفهوم',
            })}
            model={proposal.model}
            onAccept={handleAcceptProposal}
            onDiscard={() => setProposal(null)}
            onRegenerate={() => void handleGenerateProposal()}
          >
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              {proposal.data.summary}
            </p>
            <div className="space-y-2">
              {proposal.data.recommendations.map((rec, idx) => (
                <div
                  key={`${rec.area}-${idx}`}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs space-y-1"
                >
                  <p className="font-semibold text-[var(--text-primary)]">{rec.area}</p>
                  <p className="text-[var(--text-secondary)]">{rec.suggestion}</p>
                  <p className="text-[var(--text-muted)]">{rec.rationale}</p>
                </div>
              ))}
            </div>
          </AiProposalPanel>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {pickText(language, {
                    en: 'Core Framing',
                    fr: 'Cadrage principal',
                    ar: 'التأطير الأساسي',
                  })}
                </CardTitle>
                <CardDescription>
                  {pickText(language, {
                    en: 'Define the six core concept dimensions used by the instructional design engine.',
                    fr: 'Définissez les six dimensions clés analysées par le moteur pédagogique.',
                    ar: 'حدّد الأبعاد الستة الأساسية التي يعتمد عليها محرّك التصميم التعليمي.',
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={pickText(language, {
                      en: 'Subject or discipline',
                      fr: 'Discipline ou domaine',
                      ar: 'المادة أو التخصص',
                    })}
                    value={draft.subject}
                    onChange={(e) => handleChange('subject', e.target.value)}
                  />
                  <Input
                    label={pickText(language, {
                      en: 'Target learners',
                      fr: 'Public cible',
                      ar: 'المتعلّمون المستهدفون',
                    })}
                    value={draft.targetLearners}
                    onChange={(e) => handleChange('targetLearners', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={pickText(language, {
                      en: 'Learning context',
                      fr: 'Contexte d’apprentissage',
                      ar: 'سياق التعلّم',
                    })}
                    value={draft.learningContext}
                    onChange={(e) => handleChange('learningContext', e.target.value)}
                  />
                  <Input
                    label={pickText(language, {
                      en: 'Delivery constraints',
                      fr: 'Contraintes de diffusion',
                      ar: 'قيود التقديم',
                    })}
                    value={draft.deliveryConstraints}
                    onChange={(e) => handleChange('deliveryConstraints', e.target.value)}
                  />
                </div>

                <Textarea
                  label={pickText(language, {
                    en: 'Learning problem',
                    fr: 'Problématique d’apprentissage',
                    ar: 'مشكلة التعلّم',
                  })}
                  rows={4}
                  value={draft.learningProblem}
                  onChange={(e) => handleChange('learningProblem', e.target.value)}
                />

                <Textarea
                  label={pickText(language, {
                    en: 'Intended transformation',
                    fr: 'Transformation visée',
                    ar: 'التحوّل المنشود',
                  })}
                  rows={4}
                  value={draft.intendedTransformation}
                  onChange={(e) => handleChange('intendedTransformation', e.target.value)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {pickText(language, {
                    en: 'Scope & Evidence',
                    fr: 'Périmètre et indices',
                    ar: 'النطاق والأدلة',
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <Textarea
                  label={pickText(language, {
                    en: 'Evidence or institutional triggers',
                    fr: 'Indices ou déclencheurs institutionnels',
                    ar: 'الأدلة أو الدوافع المؤسسية',
                  })}
                  rows={3}
                  value={draft.evidenceOrTriggers}
                  onChange={(e) => handleChange('evidenceOrTriggers', e.target.value)}
                />
                <Textarea
                  label={pickText(language, {
                    en: 'Scope boundaries (out of scope)',
                    fr: 'Limites du périmètre (hors périmètre)',
                    ar: 'حدود النطاق (خارج المقرر)',
                  })}
                  rows={3}
                  value={draft.scopeBoundaries}
                  onChange={(e) => handleChange('scopeBoundaries', e.target.value)}
                />

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[var(--border-subtle)]">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={hydrateFromProject}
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
                      : pickText(language, {
                          en: 'Run Check',
                          fr: 'Vérifier',
                          ar: 'فحص التحليل',
                        })}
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
              </CardContent>
            </Card>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {pickText(language, {
                    en: 'Concept Diagnostic',
                    fr: 'Diagnostic du concept',
                    ar: 'تشخيص المفهوم',
                  })}
                </CardTitle>
                <CardDescription className="tabular-nums">
                  {pickText(language, {
                    en: `${filledCoreCount} of 6 core fields filled`,
                    fr: `${filledCoreCount} champs clés sur 6 renseignés`,
                    ar: `تم تعبئة ${filledCoreCount} من 6 حقول أساسية`,
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                {evaluation ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-muted)]">
                        {pickText(language, { en: 'Completeness', fr: 'Complétude', ar: 'الاكتمال' })}
                      </span>
                      <Badge variant={evaluation.status === 'ready' ? 'success' : 'warning'} className="tabular-nums">
                        {evaluation.completenessScore}%
                      </Badge>
                    </div>
                    {evaluation.missingFields.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[var(--status-error-fg)]">
                          {pickText(language, { en: 'Missing', fr: 'Manquant', ar: 'حقول ناقصة' })}
                        </p>
                        <ul className="list-disc ps-4 text-xs text-[var(--text-secondary)] space-y-0.5">
                          {evaluation.missingFields.map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {evaluation.weakFields.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {pickText(language, {
                            en: 'Needs more detail',
                            fr: 'À approfondir',
                            ar: 'تحتاج تفصيلاً أكثر',
                          })}
                        </p>
                        <ul className="list-disc ps-4 text-xs text-[var(--text-secondary)] space-y-0.5">
                          {evaluation.weakFields.map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {evaluation.recommendations.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)]">
                        <p className="text-xs font-semibold text-[var(--text-muted)]">
                          {pickText(language, { en: 'Next improvements', fr: 'Améliorations', ar: 'توصيات التحسين' })}
                        </p>
                        <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                          {evaluation.recommendations.slice(0, 4).map((rec, i) => (
                            <li key={i}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    {pickText(language, {
                      en: 'Run Check or Approve & Save to inspect completeness and weak framing areas.',
                      fr: 'Lancez Vérifier ou Valider et enregistrer pour afficher le diagnostic.',
                      ar: 'اضغط فحص التحليل أو اعتماد وحفظ لعرض التشخيص الكامل.',
                    })}
                  </p>
                )}

                <div className="pt-3 border-t border-[var(--border-subtle)]">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full justify-between"
                    onClick={() => onNavigate('needs-analysis')}
                  >
                    {t.nav['needs-analysis']}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </form>
      </div>
    </StudioLayout>
  );
}
