import { useCallback, useEffect, useState } from 'react';
import { CreateProjectModal } from '../components/dashboard/CreateProjectModal.tsx';
import { DashboardHeader } from '../components/dashboard/DashboardHeader.tsx';
import { GuidanceArea } from '../components/dashboard/GuidanceArea.tsx';
import { LearningDesignProgress } from '../components/dashboard/LearningDesignProgress.tsx';
import { MetricSummaryGrid } from '../components/dashboard/MetricSummaryGrid.tsx';
import { QuickAccessGrid } from '../components/dashboard/QuickAccessGrid.tsx';
import { RecentProjectsSection } from '../components/dashboard/RecentProjectsSection.tsx';
import { Alert, Button } from '../components/ui/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import {
  projectsApi,
  type BackendProjectStatus,
  type ProjectRecord,
} from '../services/api/wismuApi.ts';
import type {
  DashboardSummaryMetrics,
  LearningProjectSummary,
  ProjectStatus,
} from '../types/dashboard.ts';
import type { RouteId } from '../types/navigation.ts';
import { deriveDashboardStageStates } from '../utils/workspaceMapper.ts';

interface OverviewPageProps {
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
}

function normalizeStatus(status: BackendProjectStatus): ProjectStatus {
  if (status === 'in-review') return 'review';
  return status;
}

function formatDateLabel(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(locale === 'ar' ? 'ar' : locale === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  const { firebaseUser, profile, isAuthenticated } = useAuth();
  const { language, t } = usePreferences();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<DashboardSummaryMetrics>({
    totalProjects: null,
    activeProjects: null,
    completedProjects: null,
    resourcesCreated: null,
  });
  const [recentProjects, setRecentProjects] = useState<LearningProjectSummary[]>([]);

  const userDisplayName =
    profile?.fullName || firebaseUser?.displayName || firebaseUser?.email || null;

  const loadDashboard = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, listRes] = await Promise.all([
        projectsApi.summary(),
        projectsApi.list({ limit: 8 }),
      ]);
      setMetrics({
        totalProjects: summaryRes.summary.totalProjects,
        activeProjects: summaryRes.summary.activeProjects,
        completedProjects: summaryRes.summary.completedProjects,
        resourcesCreated: summaryRes.summary.resourcesCreated,
      });

      const mappedProjects: LearningProjectSummary[] = listRes.projects.map((p: ProjectRecord) => ({
        id: String(p.id),
        title: p.title,
        discipline: p.subject || '—',
        targetAudience: p.targetAudience || '—',
        status: normalizeStatus(p.status),
        updatedAt: formatDateLabel(p.updatedAt, language),
        progressPercent: p.progressPercent ?? 0,
      }));

      if (listRes.projects.length > 0) {
        try {
          const { workspace } = await projectsApi.getWorkspace(listRes.projects[0].id);
          mappedProjects[0].stageStates = deriveDashboardStageStates(workspace);
        } catch {
          // Non-fatal: dashboard summary and project cards still render cleanly
        }
      }

      setRecentProjects(mappedProjects);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, language]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleOpenProject = (projectId: string) => {
    onNavigate('projects', { projectId });
  };

  const handleCreated = async (project: ProjectRecord) => {
    await loadDashboard();
    onNavigate('projects', { projectId: String(project.id) });
  };

  const retryLabel =
    language === 'fr' ? 'Réessayer' : language === 'ar' ? 'إعادة المحاولة' : 'Retry';

  return (
    <div className="space-y-10">
      <DashboardHeader
        userDisplayName={userDisplayName}
        isAuthenticated={isAuthenticated}
        onCreateProject={() => setCreateModalOpen(true)}
        onNavigate={onNavigate}
      />

      {error && (
        <Alert
          variant="error"
          title={
            language === 'fr'
              ? 'Erreur de chargement du tableau de bord'
              : language === 'ar'
                ? 'تعذر تحميل بيانات لوحة التحكم'
                : 'Unable to load dashboard data'
          }
          dismissLabel={t.common.dismiss}
          onDismiss={() => setError(null)}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => void loadDashboard()}>
              {retryLabel}
            </Button>
          </div>
        </Alert>
      )}

      <MetricSummaryGrid
        metrics={metrics}
        loading={loading}
        isConnected={isAuthenticated}
      />

      <RecentProjectsSection
        projects={recentProjects}
        loading={loading}
        onCreateProject={() => setCreateModalOpen(true)}
        onOpenProject={handleOpenProject}
        onNavigate={onNavigate}
      />

      <LearningDesignProgress
        stageStates={recentProjects[0]?.stageStates}
        onNavigate={onNavigate}
      />

      <QuickAccessGrid onNavigate={onNavigate} />

      <GuidanceArea onNavigate={onNavigate} />

      <CreateProjectModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onNavigate={onNavigate}
        onCreated={(project) => void handleCreated(project)}
      />
    </div>
  );
}
