import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  FileType,
  GitBranch,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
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
  Select,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  documentsApi,
  qaApi,
  type DocumentExportFormat,
  type QaAnalysisReport,
  type QaDependencyAlert,
  type QaStatus,
  type QualityReportRecord,
} from '../../../services/api/wismuApi.ts';
import type { Language, RouteId } from '../../../types/navigation.ts';

const STATUS_BADGE: Record<QaStatus, 'success' | 'warning' | 'error' | 'neutral'> = {
  Satisfactory: 'success',
  'Needs Improvement': 'warning',
  'Missing Information': 'error',
  'Not Applicable': 'neutral',
};

const PRIORITY_BADGE: Record<string, 'error' | 'warning' | 'neutral'> = {
  high: 'error',
  medium: 'warning',
  low: 'neutral',
};

interface QualityStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function QualityStudioPage({ onNavigate }: QualityStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [report, setReport] = useState<QaAnalysisReport | null>(null);
  const [savedReports, setSavedReports] = useState<QualityReportRecord[]>([]);
  const [dependencies, setDependencies] = useState<QaDependencyAlert[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | QaStatus>('all');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resolvingId, setResolvingId] = useState<number | null>(null);
  const [exportLanguage, setExportLanguage] = useState<Language>(language);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  useEffect(() => {
    setExportLanguage(language);
  }, [language]);

  const loadQaData = useCallback(async () => {
    if (!selectedProjectId) {
      setReport(null);
      setSavedReports([]);
      setDependencies([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [analysisRes, reportsRes, depsRes] = await Promise.all([
        qaApi.analyze(selectedProjectId),
        qaApi.listReports(selectedProjectId),
        qaApi.listDependencies(selectedProjectId),
      ]);
      setReport(analysisRes.report);
      setSavedReports(reportsRes.reports);
      setDependencies(depsRes.dependencies);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run quality analysis.');
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    void loadQaData();
  }, [loadQaData]);

  const handleSaveReport = async () => {
    if (!selectedProjectId) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await qaApi.saveReport(selectedProjectId);
      setReport(res.report);
      setLastSavedAt(new Date());
      setNotice(
        pickText(language, {
          en: `Quality report saved to PostgreSQL (Score: ${res.report.scoreCalculation.score}%).`,
          fr: `Rapport qualité enregistré (Score : ${res.report.scoreCalculation.score}%).`,
          ar: `تم حفظ تقرير الجودة في قاعدة البيانات (النتيجة: ${res.report.scoreCalculation.score}%).`,
        }),
      );
      const reportsRes = await qaApi.listReports(selectedProjectId);
      setSavedReports(reportsRes.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save quality report.');
    } finally {
      setSaving(false);
    }
  };

  const handleResolveDependency = async (
    entryId: number,
    status: 'completed' | 'dismissed',
  ) => {
    if (!selectedProjectId) return;
    setResolvingId(entryId);
    setError('');
    try {
      await qaApi.resolveDependency(selectedProjectId, entryId, {
        status,
        decision:
          status === 'completed'
            ? 'Reviewed downstream record and approved follow-up.'
            : 'Reviewed and determined no downstream change required.',
      });
      await loadQaData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update dependency review.');
    } finally {
      setResolvingId(null);
    }
  };

  const handleExportReport = async (reportId: string, format: 'md' | 'txt' | 'json') => {
    if (!selectedProjectId) return;
    setError('');
    try {
      await qaApi.exportReport(selectedProjectId, reportId, format);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to export quality report.');
    }
  };

  const handleDocumentExportReport = async (reportId: string, format: DocumentExportFormat) => {
    if (!selectedProjectId || exportingKey) return;
    setExportingKey(`${reportId}:${format}`);
    setError('');
    setNotice('');
    try {
      await documentsApi.exportQualityReport(selectedProjectId, reportId, format, {
        language: exportLanguage,
      });
      const label = format.toUpperCase();
      setNotice(
        pickText(language, {
          en: `Quality report ${label} downloaded successfully.`,
          fr: `Rapport qualité ${label} téléchargé avec succès.`,
          ar: `تم تنزيل تقرير الجودة بصيغة ${label} بنجاح.`,
        }),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to export formatted quality report.',
              fr: 'Impossible d’exporter le rapport qualité mis en page.',
              ar: 'تعذّر تصدير تقرير الجودة المنسّق.',
            }),
      );
    } finally {
      setExportingKey(null);
    }
  };

  const visibleDimensions =
    report?.dimensions.filter((d) => statusFilter === 'all' || d.status === statusFilter) ?? [];
  const pendingDeps = dependencies.filter((d) => d.status === 'planned');

  return (
    <StudioLayout
      studioId="quality"
      pillar="development"
      title={t.nav.quality}
      description={pickText(language, {
        en: 'Analyse all 14 pedagogical quality dimensions, alignment gaps, and objective-change dependencies using transparent, evidence-based scoring.',
        fr: 'Analysez les 14 dimensions qualité, les écarts d’alignement et les dépendances suite aux modifications d’objectifs.',
        ar: 'حلّل أبعاد الجودة التربوية الـ 14 وفجوات المواءمة وتتبّع التبعيات باحتساب شفاف قائم على الأدلة.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
      headerActions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadQaData()}
            disabled={!selectedProjectId || loading}
            startIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />}
          >
            {pickText(language, { en: 'Re-run Audit', fr: 'Relancer l’audit', ar: 'إعادة الفحص' })}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => void handleSaveReport()}
            disabled={!selectedProjectId || saving || loading}
            startIcon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            {saving
              ? pickText(language, { en: 'Saving...', fr: 'Enregistrement…', ar: 'جارٍ الحفظ...' })
              : pickText(language, {
                  en: 'Save Quality Report',
                  fr: 'Enregistrer le rapport',
                  ar: 'حفظ تقرير الجودة',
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
            void loadQaData();
          }}
          onGoToProjects={() => onNavigate('projects')}
          validationStatus={
            !report
              ? 'unvalidated'
              : report.scoreCalculation.counts.missingInformation === 0 &&
                  report.scoreCalculation.counts.needsImprovement === 0
                ? 'validated'
                : 'needs_review'
          }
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

        {notice && (
          <Alert
            variant="success"
            title={pickText(language, { en: 'Success', fr: 'Succès', ar: 'تم بنجاح' })}
            onDismiss={() => setNotice('')}
          >
            {notice}
          </Alert>
        )}

        {report && (
          <>
            {/* Score Summary & Transparent Formula */}
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-[var(--brand-secondary)]" aria-hidden="true" />
                      <CardTitle>
                        {pickText(language, {
                          en: 'Quality Score & Calculation Method',
                          fr: 'Score qualité et méthode de calcul',
                          ar: 'نتيجة الجودة ومنهجية الاحتساب',
                        })}
                      </CardTitle>
                      <Badge variant="navy" className="text-sm tabular-nums">
                        {report.scoreCalculation.score}%
                      </Badge>
                    </div>
                    <CardDescription>{report.scoreCalculation.formula}</CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-xs tabular-nums">
                    <Badge variant="success">
                      {report.scoreCalculation.counts.satisfactory} Satisfactory (100)
                    </Badge>
                    <Badge variant="warning">
                      {report.scoreCalculation.counts.needsImprovement} Needs Improvement (50)
                    </Badge>
                    <Badge variant="error">
                      {report.scoreCalculation.counts.missingInformation} Missing Info (0)
                    </Badge>
                    <Badge variant="neutral">
                      {report.scoreCalculation.counts.notApplicable} N/A (excluded)
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-[var(--text-muted)]">
                <p className="tabular-nums">
                  Earned: <strong>{report.scoreCalculation.totalPointsEarned}</strong> /{' '}
                  {report.scoreCalculation.maxPossiblePoints} points across{' '}
                  {report.scoreCalculation.counts.applicable} applicable dimension(s).
                </p>
                <p>{report.disclaimer}</p>
              </CardContent>
            </Card>

            {/* Alignment Gap Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {pickText(language, {
                        en: 'Objectives without content',
                        fr: 'Objectifs sans contenu',
                        ar: 'أهداف بلا محتوى',
                      })}
                    </span>
                    <Badge
                      variant={
                        report.alignmentGaps.objectivesWithoutContent.length === 0
                          ? 'success'
                          : 'error'
                      }
                      className="tabular-nums"
                    >
                      {report.alignmentGaps.objectivesWithoutContent.length}
                    </Badge>
                  </div>
                  {report.alignmentGaps.objectivesWithoutContent.length > 0 ? (
                    <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                      {report.alignmentGaps.objectivesWithoutContent.map((o) => (
                        <li key={o.id}>• {o.statement}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-fg)]" aria-hidden="true" />
                      All objectives covered
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {pickText(language, {
                        en: 'Objectives without activities',
                        fr: 'Objectifs sans activité',
                        ar: 'أهداف بلا أنشطة',
                      })}
                    </span>
                    <Badge
                      variant={
                        report.alignmentGaps.objectivesWithoutActivities.length === 0
                          ? 'success'
                          : 'error'
                      }
                      className="tabular-nums"
                    >
                      {report.alignmentGaps.objectivesWithoutActivities.length}
                    </Badge>
                  </div>
                  {report.alignmentGaps.objectivesWithoutActivities.length > 0 ? (
                    <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                      {report.alignmentGaps.objectivesWithoutActivities.map((o) => (
                        <li key={o.id}>• {o.statement}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-fg)]" aria-hidden="true" />
                      All objectives practiced
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {pickText(language, {
                        en: 'Objectives without assessments',
                        fr: 'Objectifs sans évaluation',
                        ar: 'أهداف بلا تقييم',
                      })}
                    </span>
                    <Badge
                      variant={
                        report.alignmentGaps.objectivesWithoutAssessments.length === 0
                          ? 'success'
                          : 'error'
                      }
                      className="tabular-nums"
                    >
                      {report.alignmentGaps.objectivesWithoutAssessments.length}
                    </Badge>
                  </div>
                  {report.alignmentGaps.objectivesWithoutAssessments.length > 0 ? (
                    <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                      {report.alignmentGaps.objectivesWithoutAssessments.map((o) => (
                        <li key={o.id}>• {o.statement}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-fg)]" aria-hidden="true" />
                      All objectives assessed
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Dependency Tracking Alerts */}
            {pendingDeps.length > 0 && (
              <Card className="border-[var(--status-warning-fg)]/40">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-[var(--status-warning-fg)]" aria-hidden="true" />
                    <CardTitle className="text-base">
                      {pickText(language, {
                        en: `Dependency Review Required (${pendingDeps.length})`,
                        fr: `Dépendances à vérifier (${pendingDeps.length})`,
                        ar: `تبعيات تحتاج مراجعة (${pendingDeps.length})`,
                      })}
                    </CardTitle>
                  </div>
                  <CardDescription>
                    {pickText(language, {
                      en: 'An approved learning objective changed. Related records were NOT modified automatically—review and approve or dismiss below.',
                      fr: 'Un objectif approuvé a changé. Aucun élément lié n’a été modifié automatiquement.',
                      ar: 'تم تعديل هدف معتمد. لم تُغيّر السجلات المرتبطة تلقائياً—يرجى المراجعة والاعتماد.',
                    })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs">
                  {pendingDeps.map((dep) => (
                    <div
                      key={dep.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3"
                    >
                      <div className="space-y-1 flex-1 min-w-[220px]">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-warning-fg)]" aria-hidden="true" />
                          <span className="font-semibold text-[var(--text-primary)]">
                            {dep.title}
                          </span>
                          <Badge variant="neutral">{dep.targetArea}</Badge>
                        </div>
                        <p className="text-[var(--text-secondary)]">{dep.observation}</p>
                        {dep.reflection && (
                          <p className="text-[var(--text-muted)]">{dep.reflection}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={resolvingId === dep.id}
                          onClick={() => void handleResolveDependency(dep.id, 'dismissed')}
                        >
                          {pickText(language, { en: 'Dismiss', fr: 'Ignorer', ar: 'تجاهل' })}
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={resolvingId === dep.id}
                          onClick={() => void handleResolveDependency(dep.id, 'completed')}
                        >
                          {pickText(language, {
                            en: 'Approve Review',
                            fr: 'Approuver',
                            ar: 'اعتماد المراجعة',
                          })}
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* 14 Review Dimensions */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {pickText(language, {
                    en: '14 Review Dimensions',
                    fr: '14 dimensions de revue',
                    ar: 'أبعاد المراجعة الـ 14',
                  })}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'Missing Information', 'Needs Improvement', 'Satisfactory', 'Not Applicable'] as const).map(
                    (filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setStatusFilter(filter)}
                        className={`rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                          statusFilter === filter
                            ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)]/70 dark:bg-[var(--wismu-teal-900)]/35 text-[var(--text-primary)] font-medium'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {filter === 'all' ? 'All (14)' : filter}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleDimensions.map((dim) => (
                  <Card key={dim.id}>
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <CardTitle className="text-sm">{dim.dimension}</CardTitle>
                        <div className="flex items-center gap-1.5">
                          <Badge variant={PRIORITY_BADGE[dim.priority] ?? 'neutral'}>
                            {dim.priority}
                          </Badge>
                          <Badge variant={STATUS_BADGE[dim.status]}>{dim.status}</Badge>
                        </div>
                      </div>
                      <CardDescription className="text-xs">{dim.finding}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      <p className="text-[var(--text-secondary)]">
                        <strong>Explanation:</strong> {dim.explanation}
                      </p>
                      <p className="text-[var(--text-muted)]">
                        <strong>Evidence:</strong> {dim.evidence}
                      </p>
                      <p className="text-[var(--text-primary)] pt-1 border-t border-[var(--border-subtle)]">
                        <strong>Recommended improvement:</strong> {dim.recommendedImprovement}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Saved Reports History & Export */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {pickText(language, {
                  en: 'Saved Quality Reports',
                  fr: 'Rapports qualité enregistrés',
                  ar: 'تقارير الجودة المحفوظة',
                })}
              </h2>
              <Badge variant="neutral" className="tabular-nums">
                {savedReports.length}
              </Badge>
            </div>
            {savedReports.length > 0 && (
              <div className="w-44">
                <Select
                  label={pickText(language, {
                    en: 'Export language',
                    fr: 'Langue d’export',
                    ar: 'لغة التصدير',
                  })}
                  value={exportLanguage}
                  disabled={exportingKey !== null}
                  onChange={(event) => setExportLanguage(event.target.value as Language)}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'fr', label: 'Français' },
                    { value: 'ar', label: 'العربية' },
                  ]}
                />
              </div>
            )}
          </div>
          {savedReports.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={pickText(language, {
                en: 'No saved quality reports yet',
                fr: 'Aucun rapport enregistré',
                ar: 'لا توجد تقارير محفوظة بعد',
              })}
              description={pickText(language, {
                en: 'Click Save Quality Report above to archive this audit in PostgreSQL and export it.',
                fr: 'Cliquez sur Enregistrer le rapport pour archiver et exporter cet audit.',
                ar: 'اضغط حفظ تقرير الجودة لحفظ هذا التدقيق وتصديره.',
              })}
            />
          ) : (
            <div className="space-y-2.5">
              {savedReports.map((saved) => (
                <Card key={saved.id}>
                  <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="navy" className="tabular-nums">
                        {saved.alignmentScore}%
                      </Badge>
                      <span className="font-medium text-[var(--text-primary)]">
                        {new Date(saved.createdAt).toLocaleString()}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        ({saved.findings.length} dimensions)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleDocumentExportReport(saved.id, 'pdf')}
                        disabled={exportingKey !== null}
                        aria-busy={exportingKey === `${saved.id}:pdf`}
                        aria-label={`${pickText(language, { en: 'Export quality report PDF', fr: 'Exporter le rapport PDF', ar: 'تصدير تقرير الجودة PDF' })} (${saved.alignmentScore}%)`}
                        startIcon={
                          exportingKey === `${saved.id}:pdf` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                      >
                        PDF
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleDocumentExportReport(saved.id, 'docx')}
                        disabled={exportingKey !== null}
                        aria-busy={exportingKey === `${saved.id}:docx`}
                        aria-label={`${pickText(language, { en: 'Export quality report DOCX', fr: 'Exporter le rapport DOCX', ar: 'تصدير تقرير الجودة DOCX' })} (${saved.alignmentScore}%)`}
                        startIcon={
                          exportingKey === `${saved.id}:docx` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <FileType className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                      >
                        DOCX
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleExportReport(saved.id, 'md')}
                        startIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        MD
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleExportReport(saved.id, 'txt')}
                      >
                        TXT
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleExportReport(saved.id, 'json')}
                      >
                        JSON
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </StudioLayout>
  );
}
