import { CheckCircle2, Layers, Plus, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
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
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  aiApi,
  designApi,
  designEngineApi,
  projectsApi,
  type AlignmentCheckResponse,
  type ArchitectureAuditResult,
  type CourseModuleRecord,
  type CourseSessionRecord,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

interface ArchitectureAiProposal {
  sequencingRationale: string;
  modules: Array<{
    title: string;
    description: string;
    estimatedDurationMinutes: number;
    sessions: Array<{
      title: string;
      durationMinutes: number;
      learningOutcomes: string[];
    }>;
  }>;
}

interface LearningArchitectStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function LearningArchitectStudioPage({ onNavigate }: LearningArchitectStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [modules, setModules] = useState<CourseModuleRecord[]>([]);
  const [sessions, setSessions] = useState<CourseSessionRecord[]>([]);
  const [audit, setAudit] = useState<ArchitectureAuditResult | null>(null);
  const [alignment, setAlignment] = useState<AlignmentCheckResponse | null>(null);

  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [sessionDrafts, setSessionDrafts] = useState<
    Record<string, { title: string; duration: string; outcome: string }>
  >({});

  const [busy, setBusy] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [alignmentLoading, setAlignmentLoading] = useState(false);
  const [applyingProposal, setApplyingProposal] = useState(false);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [proposal, setProposal] = useState<{ model: string; data: ArchitectureAiProposal } | null>(
    null,
  );

  const loadWorkspaceData = useCallback(async () => {
    if (!selectedProjectId) {
      setModules([]);
      setSessions([]);
      setAudit(null);
      setAlignment(null);
      return;
    }
    setError('');
    try {
      const [wsRes, auditRes] = await Promise.all([
        projectsApi.getWorkspace(selectedProjectId),
        designEngineApi.auditArchitecture(selectedProjectId),
      ]);
      setModules(wsRes.workspace.modules);
      setSessions(wsRes.workspace.sessions);
      setAudit(auditRes.audit);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load course architecture.');
    }
  }, [selectedProjectId]);

  useEffect(() => {
    void loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleAddModule = async () => {
    if (!selectedProjectId || !newModuleTitle.trim()) return;
    setBusy(true);
    setError('');
    try {
      await designApi.createModule(selectedProjectId, {
        title: newModuleTitle.trim(),
        description: newModuleDesc.trim(),
        sequenceOrder: modules.length,
        estimatedDurationMinutes: 0,
      });
      setNewModuleTitle('');
      setNewModuleDesc('');
      setLastSavedAt(new Date());
      await loadWorkspaceData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create module.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveModule = async (moduleId: string) => {
    if (!selectedProjectId) return;
    setError('');
    try {
      await designApi.deleteModule(selectedProjectId, moduleId);
      setLastSavedAt(new Date());
      await loadWorkspaceData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete module.');
    }
  };

  const handleAddSession = async (moduleId: string) => {
    if (!selectedProjectId) return;
    const draft = sessionDrafts[moduleId];
    const title = (draft?.title ?? '').trim();
    if (!title) return;
    const duration = Math.max(0, Number(draft?.duration ?? 60) || 0);
    const outcome = (draft?.outcome ?? '').trim();
    const existingCount = sessions.filter((s) => s.moduleId === moduleId).length;
    setBusy(true);
    setError('');
    try {
      await designApi.createSession(selectedProjectId, moduleId, {
        title,
        durationMinutes: duration,
        learningOutcomes: outcome ? [outcome] : [],
        sequenceOrder: existingCount,
      });
      setSessionDrafts((prev) => ({
        ...prev,
        [moduleId]: { title: '', duration: '60', outcome: '' },
      }));
      setLastSavedAt(new Date());
      await loadWorkspaceData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create session.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveSession = async (sessionId: string) => {
    if (!selectedProjectId) return;
    setError('');
    try {
      await designApi.deleteSession(selectedProjectId, sessionId);
      setLastSavedAt(new Date());
      await loadWorkspaceData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete session.');
    }
  };

  const handleRunAlignmentCheck = async (saveReport = false) => {
    if (!selectedProjectId) return;
    setAlignmentLoading(true);
    setError('');
    try {
      const res = await designEngineApi.checkAlignment(selectedProjectId, saveReport);
      setAlignment(res.alignment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run instructional alignment check.');
    } finally {
      setAlignmentLoading(false);
    }
  };

  const handleGenerateProposal = async () => {
    if (!selectedProjectId) return;
    setAiLoading(true);
    setError('');
    try {
      const res = await aiApi.generateProposal<ArchitectureAiProposal>({
        task: 'course-architecture',
        projectId: selectedProjectId,
        studio: 'architect',
        language,
        prompt:
          'Propose a cohesive, sequenced course architecture with modules, timed sessions, and measurable learning outcomes tailored to the saved project objectives.',
      });
      setProposal({ model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI architecture proposal failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptProposal = async () => {
    if (!selectedProjectId || !proposal) return;
    setApplyingProposal(true);
    setError('');
    try {
      for (let mIdx = 0; mIdx < proposal.data.modules.length; mIdx += 1) {
        const mod = proposal.data.modules[mIdx]!;
        const createdMod = await designApi.createModule(selectedProjectId, {
          title: mod.title,
          description: mod.description,
          sequenceOrder: modules.length + mIdx,
          estimatedDurationMinutes: mod.estimatedDurationMinutes,
        });
        for (let sIdx = 0; sIdx < mod.sessions.length; sIdx += 1) {
          const ses = mod.sessions[sIdx]!;
          await designApi.createSession(selectedProjectId, createdMod.module.id, {
            title: ses.title,
            durationMinutes: ses.durationMinutes,
            learningOutcomes: ses.learningOutcomes,
            sequenceOrder: sIdx,
          });
        }
      }
      setProposal(null);
      setLastSavedAt(new Date());
      await loadWorkspaceData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to apply architecture proposal.');
    } finally {
      setApplyingProposal(false);
    }
  };

  const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

  return (
    <StudioLayout
      studioId="architect"
      pillar="structure"
      title={t.nav.architect}
      description={pickText(language, {
        en: 'Design sequenced modules and timed sessions, audit structure completeness, and run real instructional alignment checks.',
        fr: 'Concevez des modules et séances séquencés, auditez la structure et vérifiez l’alignement pédagogique.',
        ar: 'صمّم وحدات وجلسات متسلسلة، وافحص اكتمال الهيكلة، ونفّذ فحص المواءمة التعليمية الفعلي.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
      headerActions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleRunAlignmentCheck(false)}
            disabled={!selectedProjectId || alignmentLoading}
            startIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
          >
            {alignmentLoading
              ? pickText(language, { en: 'Checking...', fr: 'Vérification…', ar: 'جارٍ الفحص...' })
              : pickText(language, {
                  en: 'Check Alignment',
                  fr: 'Vérifier l’alignement',
                  ar: 'فحص المواءمة',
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
              ? pickText(language, { en: 'Designing...', fr: 'Conception…', ar: 'جارٍ التصميم...' })
              : pickText(language, {
                  en: 'AI Architecture Proposal',
                  fr: 'Proposition IA',
                  ar: 'مقترح هيكلة بالذكاء الاصطناعي',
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
            void loadWorkspaceData();
          }}
          onGoToProjects={() => onNavigate('projects')}
          validationStatus={alignment?.validationStatus ?? audit?.status}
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
              en: 'Proposed Course Architecture',
              fr: 'Architecture de cours proposée',
              ar: 'الهيكلة المقترحة للمقرر',
            })}
            model={proposal.model}
            applying={applyingProposal}
            onAccept={() => void handleAcceptProposal()}
            onDiscard={() => setProposal(null)}
            onRegenerate={() => void handleGenerateProposal()}
          >
            <p className="text-xs text-[var(--text-secondary)]">
              {proposal.data.sequencingRationale}
            </p>
            <div className="space-y-2.5">
              {proposal.data.modules.map((mod, idx) => (
                <div
                  key={`${mod.title}-${idx}`}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">{mod.title}</span>
                    <Badge variant="teal" className="tabular-nums">
                      {mod.estimatedDurationMinutes} min
                    </Badge>
                  </div>
                  <p className="text-[var(--text-secondary)]">{mod.description}</p>
                  <ul className="list-disc ps-4 text-[var(--text-muted)] space-y-0.5">
                    {mod.sessions.map((ses, sIdx) => (
                      <li key={sIdx}>
                        {ses.title} ({ses.durationMinutes} min)
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </AiProposalPanel>
        )}

        {/* Instructional Alignment Check Panel (Module 6) */}
        {alignment && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base">
                      {pickText(language, {
                        en: 'Instructional Alignment Check',
                        fr: 'Vérification de l’alignement pédagogique',
                        ar: 'نتيجة فحص المواءمة التعليمية',
                      })}
                    </CardTitle>
                    <Badge
                      variant={
                        alignment.validationStatus === 'validated'
                          ? 'success'
                          : alignment.validationStatus === 'needs_review'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {alignment.validationStatus}
                    </Badge>
                    <Badge variant="navy" className="tabular-nums">
                      {alignment.alignmentScore}%
                    </Badge>
                  </div>
                  <CardDescription>
                    {pickText(language, {
                      en: 'Computed from saved PostgreSQL records only. AI proposals are excluded until approved.',
                      fr: 'Calculé uniquement sur les données enregistrées en base.',
                      ar: 'يُحتسب حصراً بناءً على السجلات المعتمدة في قاعدة البيانات.',
                    })}
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleRunAlignmentCheck(true)}
                  disabled={alignmentLoading}
                  startIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {alignment.savedReportId
                    ? pickText(language, { en: 'Report Saved', fr: 'Rapport enregistré', ar: 'تم حفظ التقرير' })
                    : pickText(language, {
                        en: 'Save Quality Report',
                        fr: 'Enregistrer le rapport',
                        ar: 'حفظ تقرير الجودة',
                      })}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {alignment.checks.map((chk) => (
                  <div
                    key={chk.key}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 p-3 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{chk.score}%</span>
                      <Badge variant={chk.passed ? 'success' : 'warning'}>
                        {chk.passed ? 'Pass' : 'Review'}
                      </Badge>
                    </div>
                    <p className="font-medium text-[var(--text-primary)]">{chk.label}</p>
                    <p className="text-[var(--text-muted)]">{chk.detail}</p>
                  </div>
                ))}
              </div>
              {alignment.findings.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <p className="font-semibold text-[var(--text-primary)]">
                    {pickText(language, { en: 'Findings', fr: 'Constats', ar: 'الملاحظات' })}
                  </p>
                  {alignment.findings.map((f) => (
                    <div
                      key={f.id}
                      className="flex flex-wrap items-start justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2"
                    >
                      <span className="text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">[{f.severity}]</strong>{' '}
                        {f.message}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Add Module bar */}
        <Card>
          <CardHeader>
            <CardTitle>
              {pickText(language, {
                en: 'Add Course Module',
                fr: 'Ajouter un module',
                ar: 'إضافة وحدة تعليمية رئيسية',
              })}
            </CardTitle>
            <CardDescription>
              {pickText(language, {
                en: 'Approved modules and sessions are stored directly in PostgreSQL and audited for pacing and outcomes.',
                fr: 'Les modules et séances approuvés sont enregistrés dans PostgreSQL.',
                ar: 'تُحفظ الوحدات والجلسات المعتمدة مباشرة في قاعدة البيانات وتخضع للفحص الزمني.',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <Input
                  label={pickText(language, {
                    en: 'Module title',
                    fr: 'Titre du module',
                    ar: 'عنوان الوحدة الرئيسية',
                  })}
                  value={newModuleTitle}
                  onChange={(e) => setNewModuleTitle(e.target.value)}
                />
              </div>
              <div className="md:col-span-5">
                <Input
                  label={pickText(language, {
                    en: 'Module description / outcome',
                    fr: 'Description / acquis du module',
                    ar: 'وصف / مخرج الوحدة',
                  })}
                  value={newModuleDesc}
                  onChange={(e) => setNewModuleDesc(e.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <Button
                  type="button"
                  variant="primary"
                  className="w-full"
                  onClick={() => void handleAddModule()}
                  disabled={!selectedProjectId || !newModuleTitle.trim() || busy}
                  startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                >
                  {pickText(language, { en: 'Add', fr: 'Ajouter', ar: 'إضافة' })}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] tabular-nums">
              <Badge variant="navy">{modules.length} modules</Badge>
              <Badge variant="neutral">{sessions.length} sessions</Badge>
              <Badge variant="teal">{totalMinutes} min total</Badge>
              {audit && (
                <Badge variant={audit.status === 'validated' ? 'success' : 'warning'}>
                  Structure: {audit.structureScore}%
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {modules.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
            title={pickText(language, {
              en: 'No approved modules yet',
              fr: 'Aucun module approuvé',
              ar: 'لا توجد وحدات معتمدة بعد',
            })}
            description={pickText(language, {
              en: 'Add your first module above or generate an AI architecture proposal to review.',
              fr: 'Ajoutez un module ci-dessus ou générez une proposition IA à réviser.',
              ar: 'أضف أول وحدة أعلاه أو اطلب مقترح هيكلة بالذكاء الاصطناعي للمراجعة.',
            })}
          />
        ) : (
          <div className="space-y-5">
            {modules.map((mod, mIdx) => {
              const modSessions = sessions.filter((s) => s.moduleId === mod.id);
              const draft = sessionDrafts[mod.id] ?? { title: '', duration: '60', outcome: '' };
              return (
                <Card key={mod.id}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)] tabular-nums">
                            M{mIdx + 1}
                          </span>
                          <h3 className="text-base font-semibold text-[var(--text-primary)]">
                            {mod.title}
                          </h3>
                        </div>
                        {mod.description && (
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {mod.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRemoveModule(mod.id)}
                        aria-label="Remove module"
                        className="rounded-[var(--radius-sm)] p-1.5 text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {modSessions.length > 0 && (
                      <div className="space-y-2 ps-3 border-s border-[var(--border-default)]">
                        {modSessions.map((ses) => (
                          <div
                            key={ses.id}
                            className="flex flex-wrap items-start justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 p-3"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-[var(--text-primary)]">
                                  {ses.title}
                                </span>
                                <Badge variant="teal" className="tabular-nums">
                                  {ses.durationMinutes} min
                                </Badge>
                              </div>
                              {ses.learningOutcomes?.length > 0 && (
                                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                                  {ses.learningOutcomes.join(' • ')}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleRemoveSession(ses.id)}
                              aria-label="Remove session"
                              className="p-1 text-[var(--text-muted)] hover:text-[var(--status-error-fg)] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) =>
                          setSessionDrafts((prev) => ({
                            ...prev,
                            [mod.id]: { ...draft, title: e.target.value },
                          }))
                        }
                        placeholder={pickText(language, {
                          en: 'New session title',
                          fr: 'Titre de séance',
                          ar: 'عنوان جلسة جديدة',
                        })}
                        className="sm:col-span-5 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                      />
                      <input
                        type="number"
                        min={0}
                        value={draft.duration}
                        onChange={(e) =>
                          setSessionDrafts((prev) => ({
                            ...prev,
                            [mod.id]: { ...draft, duration: e.target.value },
                          }))
                        }
                        placeholder="min"
                        className="sm:col-span-2 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] tabular-nums"
                      />
                      <input
                        type="text"
                        value={draft.outcome}
                        onChange={(e) =>
                          setSessionDrafts((prev) => ({
                            ...prev,
                            [mod.id]: { ...draft, outcome: e.target.value },
                          }))
                        }
                        placeholder={pickText(language, {
                          en: 'Session outcome',
                          fr: 'Acquis de séance',
                          ar: 'مخرج الجلسة',
                        })}
                        className="sm:col-span-3 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="sm:col-span-2"
                        disabled={!draft.title.trim() || busy}
                        onClick={() => void handleAddSession(mod.id)}
                      >
                        {pickText(language, { en: '+ Session', fr: '+ Séance', ar: '+ جلسة' })}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </StudioLayout>
  );
}
