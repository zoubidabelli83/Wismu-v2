import { Check, Compass, Save, Sparkles } from 'lucide-react';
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
  Select,
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  aiApi,
  designEngineApi,
  methodologyApi,
  type FrameworkRecommendationResult,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

interface LearningMethodOption {
  id: string;
  name: { en: string; fr: string; ar: string };
  bestFor: { en: string; fr: string; ar: string };
  format: { en: string; fr: string; ar: string };
}

const METHOD_OPTIONS: LearningMethodOption[] = [
  {
    id: 'active-learning',
    name: { en: 'Active Learning', fr: 'Pédagogie active', ar: 'التعلّم النشط' },
    bestFor: {
      en: 'Concept mastery and sustained engagement',
      fr: 'Maîtrise conceptuelle et engagement durable',
      ar: 'إتقان المفاهيم وتعزيز الانخراط',
    },
    format: { en: 'All formats', fr: 'Tous formats', ar: 'جميع الأنماط' },
  },
  {
    id: 'problem-based',
    name: {
      en: 'Problem-Based Learning (PBL)',
      fr: 'Apprentissage par problèmes (APP)',
      ar: 'التعلّم القائم على المشكلات',
    },
    bestFor: {
      en: 'Diagnostic reasoning and transfer to novel tasks',
      fr: 'Raisonnement diagnostique et transfert',
      ar: 'التفكير التحليلي ونقل التعلّم',
    },
    format: { en: 'Small cohorts / Blended', fr: 'Petits groupes / Hybride', ar: 'مجموعات صغيرة / مدمج' },
  },
  {
    id: 'case-based',
    name: { en: 'Case-Based Teaching', fr: 'Étude de cas', ar: 'التدريس بدراسة الحالة' },
    bestFor: {
      en: 'Professional judgment and decision-making',
      fr: 'Jugement professionnel et prise de décision',
      ar: 'الحكم المهني واتخاذ القرار',
    },
    format: { en: 'In-person / Online seminar', fr: 'Présentiel / Séminaire en ligne', ar: 'حضوري / ندوة رقمية' },
  },
  {
    id: 'inquiry',
    name: { en: 'Inquiry-Based Learning', fr: 'Pédagogie par investigation', ar: 'التعلّم الاستقصائي' },
    bestFor: {
      en: 'Scientific questioning and evidence synthesis',
      fr: 'Questionnement scientifique et synthèse',
      ar: 'طرح الأسئلة العلمية وتحليل الأدلة',
    },
    format: { en: 'Lab / Seminar', fr: 'Laboratoire / Séminaire', ar: 'مختبر / ندوة' },
  },
  {
    id: 'collaborative',
    name: { en: 'Collaborative Learning', fr: 'Apprentissage collaboratif', ar: 'التعلّم التعاوني' },
    bestFor: {
      en: 'Peer explanation, negotiation, and team deliverables',
      fr: 'Explication par les pairs et travail d’équipe',
      ar: 'الشرح بين الأقران والعمل الجماعي',
    },
    format: { en: 'All formats', fr: 'Tous formats', ar: 'جميع الأنماط' },
  },
  {
    id: 'flipped',
    name: { en: 'Flipped / Blended Sequence', fr: 'Classe inversée / Hybride', ar: 'الصف المقلوب / المدمج' },
    bestFor: {
      en: 'Freeing live sessions for coaching and practice',
      fr: 'Libérer le présentiel pour la pratique guidée',
      ar: 'تخصيص الجلسات الحية للتطبيق والتوجيه',
    },
    format: { en: 'Blended / Online', fr: 'Hybride / En ligne', ar: 'مدمج / عن بُعد' },
  },
  {
    id: 'direct-instruction',
    name: { en: 'Structured Direct Instruction', fr: 'Enseignement explicite structuré', ar: 'التدريس المباشر المنظّم' },
    bestFor: {
      en: 'Foundational terminology and worked examples',
      fr: 'Terminologie de base et exemples résolus',
      ar: 'المصطلحات الأساسية والأمثلة المحلولة',
    },
    format: { en: 'All formats', fr: 'Tous formats', ar: 'جميع الأنماط' },
  },
  {
    id: 'experiential',
    name: { en: 'Experiential / Studio Practice', fr: 'Pratique expérientielle / Atelier', ar: 'التعلّم التجريبي والتطبيقي' },
    bestFor: {
      en: 'Authentic execution, critique, and iteration',
      fr: 'Exécution authentique, critique et itération',
      ar: 'التطبيق الواقعي والمراجعة والتطوير',
    },
    format: { en: 'Workshop / Lab', fr: 'Atelier / Laboratoire', ar: 'ورشة عمل / مختبر' },
  },
];

interface MethodologyAiProposal {
  primaryStrategy: string;
  rationale: string;
  recommendedMethods: Array<{
    method: string;
    purpose: string;
    fitReason: string;
  }>;
  facilitationNotes: string;
  inclusionTips: string[];
}

interface MethodologyStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function MethodologyStudioPage({ onNavigate }: MethodologyStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [selectedMethods, setSelectedMethods] = useState<string[]>([]);
  const [objectiveFocus, setObjectiveFocus] = useState<'foundation' | 'application' | 'synthesis'>(
    'application',
  );
  const [learnerLevel, setLearnerLevel] = useState<'novice' | 'intermediate' | 'advanced'>(
    'intermediate',
  );
  const [contentNature, setContentNature] = useState<'conceptual' | 'procedural' | 'applied'>(
    'applied',
  );
  const [contextConstraints, setContextConstraints] = useState('');
  const [rationale, setRationale] = useState('');

  const [recommendation, setRecommendation] = useState<FrameworkRecommendationResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [recommending, setRecommending] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [proposal, setProposal] = useState<{ model: string; data: MethodologyAiProposal } | null>(
    null,
  );

  const loadMethodology = useCallback(async () => {
    if (!selectedProjectId) return;
    setError('');
    try {
      const res = await methodologyApi.get(selectedProjectId);
      const record = res.methodology;
      if (record) {
        setSelectedMethods(record.selectedMethods ?? []);
        setObjectiveFocus(
          (record.objectiveFocus as 'foundation' | 'application' | 'synthesis') || 'application',
        );
        setLearnerLevel(
          (record.learnerLevel as 'novice' | 'intermediate' | 'advanced') || 'intermediate',
        );
        setContentNature(
          (record.contentNature as 'conceptual' | 'procedural' | 'applied') || 'applied',
        );
        setContextConstraints(record.contextConstraints ?? '');
        setRationale(record.rationale ?? '');
        setLastSavedAt(record.updatedAt ? new Date(record.updatedAt) : null);
      } else {
        setSelectedMethods([]);
        setContextConstraints(selectedProject?.learningConstraints ?? '');
        setRationale('');
        setLastSavedAt(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load methodology settings.');
    }
  }, [selectedProjectId, selectedProject]);

  useEffect(() => {
    void loadMethodology();
  }, [loadMethodology]);

  const toggleMethod = (id: string) => {
    setSelectedMethods((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleRecommendFrameworks = async () => {
    if (!selectedProjectId) return;
    setRecommending(true);
    setError('');
    try {
      const res = await designEngineApi.recommendMethodology(selectedProjectId, {
        objectiveFocus,
        learnerLevel,
        contentNature,
        contextConstraints,
      });
      setRecommendation(res.recommendation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compute framework recommendations.');
    } finally {
      setRecommending(false);
    }
  };

  const handleApplyRecommendedMethods = () => {
    if (!recommendation) return;
    setSelectedMethods((prev) =>
      Array.from(new Set([...prev, ...recommendation.recommendedMethodIds])),
    );
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId) return;
    setSaving(true);
    setError('');
    try {
      await methodologyApi.save(selectedProjectId, {
        selectedMethods,
        objectiveFocus,
        learnerLevel,
        contentNature,
        contextConstraints,
        rationale,
      });
      setLastSavedAt(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save methodology.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateProposal = async () => {
    if (!selectedProjectId) return;
    setAiLoading(true);
    setError('');
    try {
      const res = await aiApi.generateProposal<MethodologyAiProposal>({
        task: 'methodology',
        projectId: selectedProjectId,
        studio: 'methodology',
        language,
        prompt: `Recommend the most appropriate teaching methodology and explain why selected frameworks fit (do NOT recommend all frameworks). Focus: ${objectiveFocus}, Learner level: ${learnerLevel}, Content nature: ${contentNature}, Constraints: ${contextConstraints}`,
      });
      setProposal({ model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI methodology proposal failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptProposal = () => {
    if (!proposal) return;
    const summaryBlock = [
      `Primary strategy: ${proposal.data.primaryStrategy}`,
      proposal.data.rationale,
      proposal.data.recommendedMethods
        .map((m) => `• ${m.method}: ${m.fitReason}`)
        .join('\n'),
    ].join('\n\n');
    setRationale(summaryBlock);
    setProposal(null);
  };

  return (
    <StudioLayout
      studioId="methodology"
      pillar="structure"
      title={t.nav.methodology}
      description={pickText(language, {
        en: 'Selectively match instructional frameworks (ADDIE, Backward Design, Constructive Alignment, Gagné, Experiential, UDL, PBL, CBE) and teaching methods to your project.',
        fr: 'Sélectionnez de manière ciblée les cadres et méthodes pédagogiques réellement adaptés à votre projet.',
        ar: 'اختر بصورة انتقائية الأطر والأساليب التعليمية الأنسب فعلياً لمشروعك دون فرض جميع النماذج معاً.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
      headerActions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleRecommendFrameworks()}
            disabled={!selectedProjectId || recommending}
            startIcon={<Compass className="h-4 w-4" aria-hidden="true" />}
          >
            {recommending
              ? pickText(language, { en: 'Analyzing...', fr: 'Analyse…', ar: 'جارٍ التحليل...' })
              : pickText(language, {
                  en: 'Recommend Frameworks',
                  fr: 'Recommander des cadres',
                  ar: 'ترشيح الأطر المناسبة',
                })}
          </Button>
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
                  en: 'AI Strategy Proposal',
                  fr: 'Proposition IA',
                  ar: 'مقترح استراتيجية',
                })}
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <StructureProjectBar
          projects={projects}
          selectedProjectId={selectedProjectId}
          loading={loadingProjects}
          onSelectProject={setSelectedProjectId}
          onRefresh={() => {
            void refreshProjects();
            void loadMethodology();
          }}
          onGoToProjects={() => onNavigate('projects')}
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
              en: 'Proposed Instructional Methodology',
              fr: 'Méthodologie pédagogique proposée',
              ar: 'المنهجية التعليمية المقترحة',
            })}
            model={proposal.model}
            onAccept={handleAcceptProposal}
            onDiscard={() => setProposal(null)}
            onRegenerate={() => void handleGenerateProposal()}
          >
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {proposal.data.primaryStrategy}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">{proposal.data.rationale}</p>
            <div className="space-y-1.5 text-xs">
              {proposal.data.recommendedMethods.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
                >
                  <p className="font-semibold text-[var(--text-primary)]">{m.method}</p>
                  <p className="text-[var(--text-secondary)]">{m.fitReason}</p>
                </div>
              ))}
            </div>
          </AiProposalPanel>
        )}

        {recommendation && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    {pickText(language, {
                      en: 'Selective Framework Recommendations',
                      fr: 'Recommandations sélectives de cadres',
                      ar: 'ترشيحات انتقائية للأطر التربوية',
                    })}
                  </CardTitle>
                  <CardDescription>{recommendation.selectivePolicyNote}</CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleApplyRecommendedMethods}
                >
                  {pickText(language, {
                    en: 'Select suggested methods',
                    fr: 'Sélectionner les méthodes suggérées',
                    ar: 'تحديد الأساليب المقترحة',
                  })}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recommendation.selectedFrameworks.map((fw) => (
                  <div
                    key={fw.id}
                    className="rounded-[var(--radius-md)] border border-[var(--brand-secondary)]/40 bg-[var(--bg-surface-subtle)]/50 p-3.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[var(--text-primary)]">
                        {fw.name}
                      </span>
                      <Badge variant="success" className="tabular-nums">
                        Fit {fw.fitScore}%
                      </Badge>
                    </div>
                    <p className="text-[var(--text-secondary)]">{fw.summary}</p>
                    <ul className="list-disc ps-4 text-[var(--text-muted)] space-y-0.5">
                      {fw.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5 text-xs">
                <p className="font-semibold text-[var(--text-muted)]">
                  {pickText(language, {
                    en: 'Frameworks intentionally not applied:',
                    fr: 'Cadres volontairement non appliqués :',
                    ar: 'أطر لم تُطبّق على هذا المشروع:',
                  })}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {recommendation.notAppliedFrameworks.map((fw) => (
                    <div
                      key={fw.id}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-[var(--text-secondary)]"
                    >
                      <strong className="text-[var(--text-primary)]">{fw.name}:</strong>{' '}
                      {fw.whyExcluded}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {pickText(language, {
                  en: 'Decision Parameters',
                  fr: 'Paramètres de choix',
                  ar: 'معايير اختيار المنهجية',
                })}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select
                label={pickText(language, {
                  en: 'Primary objective level',
                  fr: 'Niveau d’objectif principal',
                  ar: 'مستوى الهدف الرئيسي',
                })}
                value={objectiveFocus}
                onChange={(e) =>
                  setObjectiveFocus(e.target.value as 'foundation' | 'application' | 'synthesis')
                }
                options={[
                  { value: 'foundation', label: pickText(language, { en: 'Recall & comprehension', fr: 'Mémorisation & compréhension', ar: 'التذكّر والفهم' }) },
                  { value: 'application', label: pickText(language, { en: 'Application & analysis', fr: 'Application & analyse', ar: 'التطبيق والتحليل' }) },
                  { value: 'synthesis', label: pickText(language, { en: 'Evaluation & creation', fr: 'Évaluation & création', ar: 'التقويم والإبداع' }) },
                ]}
              />
              <Select
                label={pickText(language, {
                  en: 'Learner readiness',
                  fr: 'Niveau des apprenants',
                  ar: 'جاهزية المتعلّمين',
                })}
                value={learnerLevel}
                onChange={(e) =>
                  setLearnerLevel(e.target.value as 'novice' | 'intermediate' | 'advanced')
                }
                options={[
                  { value: 'novice', label: pickText(language, { en: 'Novice / Introductory', fr: 'Débutant / Initiation', ar: 'مبتدئ / تمهيدي' }) },
                  { value: 'intermediate', label: pickText(language, { en: 'Intermediate', fr: 'Intermédiaire', ar: 'متوسط' }) },
                  { value: 'advanced', label: pickText(language, { en: 'Advanced / Practitioners', fr: 'Avancé / Praticiens', ar: 'متقدّم / ممارسون' }) },
                ]}
              />
              <Select
                label={pickText(language, {
                  en: 'Nature of content',
                  fr: 'Nature du contenu',
                  ar: 'طبيعة المحتوى',
                })}
                value={contentNature}
                onChange={(e) =>
                  setContentNature(e.target.value as 'conceptual' | 'procedural' | 'applied')
                }
                options={[
                  { value: 'conceptual', label: pickText(language, { en: 'Theoretical / Conceptual', fr: 'Théorique / Conceptuel', ar: 'نظري / مفاهيمي' }) },
                  { value: 'procedural', label: pickText(language, { en: 'Procedural / Technical', fr: 'Procédural / Technique', ar: 'إجرائي / تقني' }) },
                  { value: 'applied', label: pickText(language, { en: 'Applied / Case-driven', fr: 'Appliqué / Études de cas', ar: 'تطبيقي / حالات عملية' }) },
                ]}
              />
            </CardContent>
          </Card>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {pickText(language, {
                  en: 'Select Instructional Methods',
                  fr: 'Sélectionner les méthodes',
                  ar: 'اختيار الأساليب التعليمية',
                })}
              </h2>
              <Badge variant="teal" className="tabular-nums">
                {selectedMethods.length}{' '}
                {pickText(language, { en: 'selected', fr: 'sélectionnées', ar: 'مختارة' })}
              </Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {METHOD_OPTIONS.map((method) => {
                const active = selectedMethods.includes(method.id);
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => toggleMethod(method.id)}
                    aria-pressed={active}
                    className={`flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border p-4 text-start transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)]/70 dark:bg-[var(--wismu-teal-900)]/35'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {pickText(language, method.name)}
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            active
                              ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary)] text-white'
                              : 'border-[var(--border-default)]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" aria-hidden="true" />}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {pickText(language, method.bestFor)}
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      {pickText(language, method.format)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                {pickText(language, {
                  en: 'Context & Justification Notes',
                  fr: 'Contexte et justification',
                  ar: 'السياق ومبرّر الاختيار',
                })}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                label={pickText(language, {
                  en: 'Delivery context & constraints',
                  fr: 'Contexte et contraintes de diffusion',
                  ar: 'سياق التقديم وقيوده',
                })}
                rows={3}
                value={contextConstraints}
                onChange={(e) => setContextConstraints(e.target.value)}
              />
              <Textarea
                label={pickText(language, {
                  en: 'Alignment rationale',
                  fr: 'Justification de l’alignement',
                  ar: 'مبرّر المواءمة التربوية',
                })}
                rows={4}
                value={rationale}
                onChange={(e) => setRationale(e.target.value)}
              />
              <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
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
        </form>
      </div>
    </StudioLayout>
  );
}
