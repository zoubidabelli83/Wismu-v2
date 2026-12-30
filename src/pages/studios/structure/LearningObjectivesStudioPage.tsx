import { AlertTriangle, CheckCircle2, Plus, Sparkles, Target, Trash2 } from 'lucide-react';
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
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  aiApi,
  designApi,
  designEngineApi,
  type BloomValidationResult,
  type ObjectiveRecord,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

type ObjectiveDomain = 'cognitive' | 'affective' | 'psychomotor';

const DOMAIN_VERBS: Record<ObjectiveDomain, string[]> = {
  cognitive: ['Analyze', 'Evaluate', 'Design', 'Compare', 'Synthesize', 'Justify', 'Apply', 'Explain'],
  affective: ['Advocate', 'Demonstrate', 'Respect', 'Collaborate', 'Defend', 'Prioritize'],
  psychomotor: ['Perform', 'Assemble', 'Calibrate', 'Execute', 'Demonstrate', 'Operate'],
};

const DOMAIN_LABELS: Record<ObjectiveDomain, { en: string; fr: string; ar: string }> = {
  cognitive: { en: 'Cognitive', fr: 'Cognitif', ar: 'معرفي' },
  affective: { en: 'Affective', fr: 'Affectif', ar: 'وجداني' },
  psychomotor: { en: 'Psychomotor', fr: 'Psychomoteur', ar: 'نفسحركي' },
};

const DOMAIN_BADGE: Record<string, 'navy' | 'teal' | 'gold'> = {
  cognitive: 'navy',
  affective: 'teal',
  psychomotor: 'gold',
};

interface ObjectivesAiProposal {
  objectives: Array<{
    domain: ObjectiveDomain;
    actionVerb: string;
    expectedPerformance: string;
    conditions: string;
    criteriaForSuccess: string;
    statement: string;
  }>;
  alignmentNote: string;
}

interface LearningObjectivesStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function LearningObjectivesStudioPage({ onNavigate }: LearningObjectivesStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [objectives, setObjectives] = useState<ObjectiveRecord[]>([]);
  const [auditMap, setAuditMap] = useState<Record<number, BloomValidationResult>>({});
  const [auditStatus, setAuditStatus] = useState<'unvalidated' | 'needs_review' | 'validated'>(
    'unvalidated',
  );
  const [bloomDistribution, setBloomDistribution] = useState<Record<string, number>>({});

  const [domain, setDomain] = useState<ObjectiveDomain>('cognitive');
  const [actionVerb, setActionVerb] = useState('');
  const [expectedPerformance, setExpectedPerformance] = useState('');
  const [conditions, setConditions] = useState('');
  const [criteriaForSuccess, setCriteriaForSuccess] = useState('');
  const [liveValidation, setLiveValidation] = useState<BloomValidationResult | null>(null);

  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [applyingProposal, setApplyingProposal] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState('');
  const [proposal, setProposal] = useState<{ model: string; data: ObjectivesAiProposal } | null>(
    null,
  );

  const loadObjectives = useCallback(async () => {
    if (!selectedProjectId) {
      setObjectives([]);
      setAuditMap({});
      setAuditStatus('unvalidated');
      return;
    }
    setError('');
    try {
      const [listRes, auditRes] = await Promise.all([
        designApi.listObjectives(selectedProjectId),
        designEngineApi.auditObjectives(selectedProjectId),
      ]);
      setObjectives(listRes.objectives);
      const map: Record<number, BloomValidationResult> = {};
      for (const entry of auditRes.audit.audits) {
        map[entry.objectiveId] = entry.validation;
      }
      setAuditMap(map);
      setAuditStatus(auditRes.audit.status);
      setBloomDistribution(auditRes.audit.bloomDistribution);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load learning objectives.');
    }
  }, [selectedProjectId]);

  useEffect(() => {
    void loadObjectives();
  }, [loadObjectives]);

  // Debounced server-side Revised Bloom & vague-verb check
  useEffect(() => {
    if (!actionVerb.trim() && !expectedPerformance.trim()) {
      setLiveValidation(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void designEngineApi
        .validateObjective({
          actionVerb,
          expectedPerformance,
          domain,
          conditions,
          criteriaForSuccess,
          language,
        })
        .then((res) => setLiveValidation(res.validation))
        .catch(() => undefined);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [actionVerb, expectedPerformance, domain, conditions, criteriaForSuccess, language]);

  const buildStatement = (item: {
    actionVerb: string;
    expectedPerformance: string;
    conditions: string;
    criteriaForSuccess: string;
  }) => {
    const parts: string[] = [];
    if (item.conditions.trim()) parts.push(`${item.conditions.trim()},`);
    const verb = item.actionVerb.trim() || '[action verb]';
    const perf = item.expectedPerformance.trim() || '[expected performance]';
    parts.push(`learners will ${verb.toLowerCase()} ${perf}`);
    if (item.criteriaForSuccess.trim()) parts.push(`(${item.criteriaForSuccess.trim()})`);
    return parts.join(' ').replace(/\s+/g, ' ').trim() + '.';
  };

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId) return;
    if (!actionVerb.trim() || !expectedPerformance.trim()) {
      setError(
        pickText(language, {
          en: 'Enter both an action verb and expected performance before adding.',
          fr: 'Saisissez un verbe d’action et une performance attendue.',
          ar: 'أدخل الفعل السلوكي والأداء المتوقع قبل الإضافة.',
        }),
      );
      return;
    }

    setSaving(true);
    setError('');
    try {
      const statement = buildStatement({
        actionVerb,
        expectedPerformance,
        conditions,
        criteriaForSuccess,
      });
      await designApi.createObjective(selectedProjectId, {
        domain,
        actionVerb: actionVerb.trim(),
        expectedPerformance: expectedPerformance.trim(),
        conditions: conditions.trim(),
        criteriaForSuccess: criteriaForSuccess.trim(),
        statement,
        sortOrder: objectives.length,
      });
      setActionVerb('');
      setExpectedPerformance('');
      setConditions('');
      setCriteriaForSuccess('');
      setLiveValidation(null);
      setLastSavedAt(new Date());
      await loadObjectives();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save learning objective.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: number) => {
    if (!selectedProjectId) return;
    setError('');
    try {
      await designApi.deleteObjective(selectedProjectId, id);
      setLastSavedAt(new Date());
      await loadObjectives();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove objective.');
    }
  };

  const handleGenerateProposal = async () => {
    if (!selectedProjectId) return;
    setAiLoading(true);
    setError('');
    try {
      const res = await aiApi.generateProposal<ObjectivesAiProposal>({
        task: 'learning-objectives',
        projectId: selectedProjectId,
        studio: 'objectives',
        language,
        prompt:
          'Generate 3 measurable learning objectives aligned to Revised Bloom’s Taxonomy (avoid vague verbs like understand/know). Include observable action, domain, expected performance, conditions, and success criteria.',
      });
      setProposal({ model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI objective proposal failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptProposal = async () => {
    if (!selectedProjectId || !proposal) return;
    setApplyingProposal(true);
    setError('');
    try {
      for (let i = 0; i < proposal.data.objectives.length; i += 1) {
        const obj = proposal.data.objectives[i]!;
        await designApi.createObjective(selectedProjectId, {
          domain: obj.domain,
          actionVerb: obj.actionVerb,
          expectedPerformance: obj.expectedPerformance,
          conditions: obj.conditions,
          criteriaForSuccess: obj.criteriaForSuccess,
          statement: obj.statement,
          sortOrder: objectives.length + i,
        });
      }
      setProposal(null);
      setLastSavedAt(new Date());
      await loadObjectives();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to apply AI objectives.');
    } finally {
      setApplyingProposal(false);
    }
  };

  const activeBloomEntries = Object.entries(bloomDistribution).filter(([, count]) => count > 0);

  return (
    <StudioLayout
      studioId="objectives"
      pillar="structure"
      title={t.nav.objectives}
      description={pickText(language, {
        en: 'Formulate measurable objectives using Revised Bloom’s Taxonomy with observable verbs, performance, conditions, and success criteria.',
        fr: 'Formulez des objectifs mesurables selon la taxonomie de Bloom révisée avec verbes observables, conditions et critères.',
        ar: 'صُغ أهدافاً قابلة للقياس وفق تصنيف بلوم المعدّل مع أفعال سلوكية قابلة للملاحظة وظروف ومعايير نجاح.',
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
            ? pickText(language, { en: 'Generating...', fr: 'Génération…', ar: 'جارٍ التوليد...' })
            : pickText(language, {
                en: 'AI Objectives Proposal',
                fr: 'Proposition IA',
                ar: 'مقترح أهداف بالذكاء الاصطناعي',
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
          onRefresh={() => {
            void refreshProjects();
            void loadObjectives();
          }}
          onGoToProjects={() => onNavigate('projects')}
          validationStatus={auditStatus}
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
              en: 'Proposed Learning Objectives',
              fr: 'Objectifs d’apprentissage proposés',
              ar: 'الأهداف التعليمية المقترحة',
            })}
            model={proposal.model}
            applying={applyingProposal}
            onAccept={() => void handleAcceptProposal()}
            onDiscard={() => setProposal(null)}
            onRegenerate={() => void handleGenerateProposal()}
          >
            <div className="space-y-2.5">
              {proposal.data.objectives.map((obj, idx) => (
                <div
                  key={`${obj.actionVerb}-${idx}`}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={DOMAIN_BADGE[obj.domain] ?? 'navy'}>{obj.domain}</Badge>
                    <Badge variant="neutral">{obj.actionVerb}</Badge>
                  </div>
                  <p className="text-sm text-[var(--text-primary)]">{obj.statement}</p>
                </div>
              ))}
              <p className="text-xs text-[var(--text-muted)]">{proposal.data.alignmentNote}</p>
            </div>
          </AiProposalPanel>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>
                {pickText(language, {
                  en: 'Revised Bloom Objective Editor',
                  fr: 'Éditeur d’objectif (Bloom révisé)',
                  ar: 'محرر الهدف وفق تصنيف بلوم المعدّل',
                })}
              </CardTitle>
              <CardDescription>
                {pickText(language, {
                  en: 'Vague verbs like "understand" or "know" are flagged automatically.',
                  fr: 'Les verbes vagues comme « comprendre » ou « savoir » sont signalés automatiquement.',
                  ar: 'يتم رصد الأفعال غير القابلة للقياس مثل «يفهم» أو «يعرف» تلقائياً.',
                })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdd} className="space-y-4">
                <Select
                  label={pickText(language, {
                    en: 'Learning domain',
                    fr: 'Domaine d’apprentissage',
                    ar: 'المجال التعليمي',
                  })}
                  value={domain}
                  onChange={(e) => setDomain(e.target.value as ObjectiveDomain)}
                  options={[
                    { value: 'cognitive', label: pickText(language, DOMAIN_LABELS.cognitive) },
                    { value: 'affective', label: pickText(language, DOMAIN_LABELS.affective) },
                    { value: 'psychomotor', label: pickText(language, DOMAIN_LABELS.psychomotor) },
                  ]}
                />

                <div className="space-y-2">
                  <Input
                    label={pickText(language, {
                      en: 'Observable action verb *',
                      fr: 'Verbe d’action observable *',
                      ar: 'الفعل السلوكي القابل للملاحظة *',
                    })}
                    value={actionVerb}
                    onChange={(e) => setActionVerb(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {DOMAIN_VERBS[domain].map((verb) => (
                      <button
                        key={verb}
                        type="button"
                        onClick={() => setActionVerb(verb)}
                        className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-xs text-[var(--text-secondary)] hover:border-[var(--brand-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                      >
                        {verb}
                      </button>
                    ))}
                  </div>
                </div>

                {liveValidation?.hasVagueVerb && (
                  <Alert
                    variant="warning"
                    title={pickText(language, {
                      en: `Vague verb detected: "${liveValidation.vagueVerbDetected}"`,
                      fr: `Verbe vague détecté : « ${liveValidation.vagueVerbDetected} »`,
                      ar: `تم رصد فعل غير محدد: «${liveValidation.vagueVerbDetected}»`,
                    })}
                  >
                    <div className="space-y-2 text-xs">
                      <p>
                        {pickText(language, {
                          en: 'Choose a measurable replacement verb:',
                          fr: 'Choisissez un verbe mesurable :',
                          ar: 'اختر بديلاً قابلاً للقياس:',
                        })}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {liveValidation.suggestedReplacements.map((verb) => (
                          <button
                            key={verb}
                            type="button"
                            onClick={() => setActionVerb(verb)}
                            className="rounded-[var(--radius-sm)] border border-[var(--brand-secondary)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--brand-secondary)] cursor-pointer"
                          >
                            {verb}
                          </button>
                        ))}
                      </div>
                    </div>
                  </Alert>
                )}

                <Textarea
                  label={pickText(language, {
                    en: 'Expected performance *',
                    fr: 'Performance attendue *',
                    ar: 'الأداء المتوقع *',
                  })}
                  rows={3}
                  value={expectedPerformance}
                  onChange={(e) => setExpectedPerformance(e.target.value)}
                />

                <Input
                  label={pickText(language, {
                    en: 'Conditions',
                    fr: 'Conditions',
                    ar: 'ظروف الأداء',
                  })}
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                />

                <Input
                  label={pickText(language, {
                    en: 'Success criteria',
                    fr: 'Critères de réussite',
                    ar: 'معايير النجاح',
                  })}
                  value={criteriaForSuccess}
                  onChange={(e) => setCriteriaForSuccess(e.target.value)}
                />

                {liveValidation && (
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 p-3 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                        {liveValidation.isMeasurable ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-fg)]" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-warning-fg)]" aria-hidden="true" />
                        )}
                        {pickText(language, {
                          en: `Measurability: ${liveValidation.measurabilityScore}%`,
                          fr: `Mesurabilité : ${liveValidation.measurabilityScore}%`,
                          ar: `قابلية القياس: ${liveValidation.measurabilityScore}%`,
                        })}
                      </span>
                      <Badge variant="teal">Bloom: {liveValidation.bloomLevel}</Badge>
                    </div>
                    {liveValidation.issues.length > 0 && (
                      <ul className="list-disc ps-4 text-[var(--text-secondary)] space-y-0.5">
                        {liveValidation.issues.map((issue, idx) => (
                          <li key={idx}>{issue}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  disabled={!selectedProjectId || saving}
                  startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                >
                  {saving
                    ? pickText(language, { en: 'Saving...', fr: 'Enregistrement…', ar: 'جارٍ الحفظ...' })
                    : pickText(language, {
                        en: 'Approve & Add Objective',
                        fr: 'Valider et ajouter l’objectif',
                        ar: 'اعتماد وإضافة الهدف',
                      })}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {pickText(language, {
                  en: 'Approved Learning Objectives',
                  fr: 'Objectifs d’apprentissage validés',
                  ar: 'الأهداف التعليمية المعتمدة',
                })}
              </h2>
              <Badge variant="neutral" className="tabular-nums">
                {objectives.length}
              </Badge>
            </div>

            {activeBloomEntries.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeBloomEntries.map(([level, count]) => (
                  <Badge key={level} variant="teal" className="tabular-nums">
                    {level}: {count}
                  </Badge>
                ))}
              </div>
            )}

            {objectives.length === 0 ? (
              <EmptyState
                icon={<Target className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
                title={pickText(language, {
                  en: 'No approved objectives yet',
                  fr: 'Aucun objectif approuvé pour l’instant',
                  ar: 'لا توجد أهداف معتمدة بعد',
                })}
                description={pickText(language, {
                  en: 'Add a measurable objective using the editor or generate an AI proposal to review.',
                  fr: 'Ajoutez un objectif mesurable via l’éditeur ou générez une proposition IA.',
                  ar: 'أضف هدفاً قابلاً للقياس عبر المحرر أو اطلب مقترحاً للمراجعة.',
                })}
              />
            ) : (
              <div className="space-y-3">
                {objectives.map((item, idx) => {
                  const validation = auditMap[item.id];
                  return (
                    <Card key={item.id}>
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                              LO-{String(idx + 1).padStart(2, '0')}
                            </span>
                            <Badge variant={DOMAIN_BADGE[item.domain] ?? 'navy'}>
                              {item.domain}
                            </Badge>
                            {validation && (
                              <Badge variant={validation.hasVagueVerb ? 'warning' : 'teal'}>
                                {validation.hasVagueVerb
                                  ? pickText(language, {
                                      en: 'Vague verb',
                                      fr: 'Verbe vague',
                                      ar: 'فعل عام',
                                    })
                                  : validation.bloomLevel}
                              </Badge>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleRemove(item.id)}
                            aria-label={pickText(language, {
                              en: 'Remove objective',
                              fr: 'Supprimer l’objectif',
                              ar: 'حذف الهدف',
                            })}
                            className="rounded-[var(--radius-sm)] p-1.5 text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                          {item.statement || buildStatement(item)}
                        </p>
                        {validation && !validation.isMeasurable && validation.issues.length > 0 && (
                          <p className="text-xs text-[var(--status-warning-fg)]">
                            {validation.issues[0]}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </StudioLayout>
  );
}
