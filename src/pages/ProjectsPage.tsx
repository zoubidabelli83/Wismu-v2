import { Archive, Copy, FolderOpen, FolderPlus, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  ProgressBar,
  Select,
  Skeleton,
  type BadgeVariant,
} from '../components/ui/index.ts';
import { ExportBlueprintModal } from '../components/workspace/ExportBlueprintModal.tsx';
import { ProjectCreationForm } from '../components/workspace/ProjectCreationForm.tsx';
import { StageGuidancePanel } from '../components/workspace/StageGuidancePanel.tsx';
import { VersionHistoryPanel } from '../components/workspace/VersionHistoryPanel.tsx';
import { WorkspaceHeader } from '../components/workspace/WorkspaceHeader.tsx';
import { WorkspaceStageForms } from '../components/workspace/WorkspaceStageForms.tsx';
import { WorkspaceStageNav } from '../components/workspace/WorkspaceStageNav.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { createEmptyStages, WORKSPACE_STAGE_ORDER } from '../data/workspaceConfig.ts';
import { WORKSPACE_TRANSLATIONS } from '../i18n/workspaceTranslations.ts';
import { ApiError } from '../services/api/client.ts';
import {
  projectsApi,
  versionsApi,
  type BackendProjectStatus,
  type BackendStageKey,
  type ProjectRecord,
} from '../services/api/wismuApi.ts';
import type {
  ExperienceLevel,
  ProjectBriefData,
  StageCompletionStatus,
  WorkspaceSessionProject,
  WorkspaceStageId,
  WorkspaceVersionEntry,
} from '../types/workspace.ts';
import {
  formatWorkspaceDateTime,
  mapRecordToBrief,
  mapVersionEntries,
  mapWorkspaceToStages,
  toBackendFormat,
} from '../utils/workspaceMapper.ts';
import {
  computeWorkspaceProgress,
  evaluateStage,
} from '../utils/workspaceValidation.ts';

type ViewMode = 'hub' | 'create' | 'workspace';

interface ProjectsPageProps {
  params?: URLSearchParams;
}

const STAGE_TO_BACKEND: Record<WorkspaceStageId, BackendStageKey> = {
  concept: 'concept',
  needs_analysis: 'needs-analysis',
  objectives: 'learning-objectives',
  architecture: 'course-architecture',
  methodology: 'methodology',
  content: 'content',
  activities: 'activities',
  assessment: 'assessment',
  quality: 'quality-review',
};

const BACKEND_TO_STAGE: Record<string, WorkspaceStageId> = {
  concept: 'concept',
  'needs-analysis': 'needs_analysis',
  'learning-objectives': 'objectives',
  'course-architecture': 'architecture',
  methodology: 'methodology',
  content: 'content',
  activities: 'activities',
  assessment: 'assessment',
  'quality-review': 'quality',
};

function statusBadgeVariant(status: BackendProjectStatus): BadgeVariant {
  switch (status) {
    case 'active':
      return 'teal';
    case 'in-review':
      return 'warning';
    case 'completed':
      return 'success';
    default:
      return 'neutral';
  }
}

function clearProjectIdQuery(): void {
  const rawHash = window.location.hash;
  if (!rawHash || !rawHash.includes('?')) return;
  const withoutHash = rawHash.replace(/^#/, '');
  const [rawPath, rawQuery = ''] = withoutHash.split('?');
  const nextParams = new URLSearchParams(rawQuery);
  if (!nextParams.has('projectId')) return;
  nextParams.delete('projectId');
  const nextSearch = nextParams.toString();
  const nextHash = nextSearch ? `#${rawPath}?${nextSearch}` : `#${rawPath}`;
  window.history.replaceState(null, '', nextHash);
}

export function ProjectsPage({ params }: ProjectsPageProps) {
  const { language, t } = usePreferences();
  const wt = WORKSPACE_TRANSLATIONS[language];

  const [mode, setMode] = useState<ViewMode>('hub');
  const [projectsList, setProjectsList] = useState<ProjectRecord[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listLoaded, setListLoaded] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [activeProjectStatus, setActiveProjectStatus] = useState<BackendProjectStatus>('draft');
  const [project, setProject] = useState<WorkspaceSessionProject | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const [activeStage, setActiveStage] = useState<WorkspaceStageId>('concept');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('intermediate');
  const [versions, setVersions] = useState<WorkspaceVersionEntry[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BackendProjectStatus | 'all'>('all');

  const dirtyStagesRef = useRef<Set<WorkspaceStageId>>(new Set());

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyProjectId, setBusyProjectId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const labels = useMemo(
    () => ({
      open: language === 'fr' ? 'Ouvrir' : language === 'ar' ? 'فتح' : 'Open',
      duplicate: language === 'fr' ? 'Dupliquer' : language === 'ar' ? 'نسخ' : 'Duplicate',
      archive: language === 'fr' ? 'Archiver' : language === 'ar' ? 'أرشفة' : 'Archive',
      delete: language === 'fr' ? 'Supprimer' : language === 'ar' ? 'حذف' : 'Delete',
      retry: language === 'fr' ? 'Réessayer' : language === 'ar' ? 'إعادة المحاولة' : 'Retry',
      deleteTitle:
        language === 'fr'
          ? 'Supprimer ce projet ?'
          : language === 'ar'
            ? 'حذف هذا المشروع؟'
            : 'Delete this project?',
      deleteBody:
        language === 'fr'
          ? 'Cette action supprimera définitivement le projet ainsi que ses objectifs, modules, ressources et historiques.'
          : language === 'ar'
            ? 'سيؤدي هذا الإجراء إلى حذف المشروع وجميع أهدافه ووحداته وموارده وإصداراته نهائياً.'
            : 'This permanently deletes the project and all its objectives, modules, resources, and version history.',
      confirmDelete:
        language === 'fr' ? 'Supprimer définitivement' : language === 'ar' ? 'حذف نهائي' : 'Delete permanently',
      loadError:
        language === 'fr'
          ? 'Impossible de charger les projets'
          : language === 'ar'
            ? 'تعذر تحميل المشاريع'
            : 'Unable to load projects',
      missingProjectMsg:
        language === 'fr'
          ? 'Le projet demandé est introuvable ou a été supprimé.'
          : language === 'ar'
            ? 'المشروع المطلوب غير موجود أو تم حذفه.'
            : 'The requested project was not found or has been deleted.',
      archivedMsg:
        language === 'fr'
          ? 'Projet archivé avec succès.'
          : language === 'ar'
            ? 'تمت أرشفة المشروع بنجاح.'
            : 'Project archived successfully.',
      duplicatedMsg:
        language === 'fr'
          ? 'Projet dupliqué avec succès.'
          : language === 'ar'
            ? 'تم نسخ المشروع بنجاح.'
            : 'Project duplicated successfully.',
      deletedMsg:
        language === 'fr'
          ? 'Projet supprimé.'
          : language === 'ar'
            ? 'تم حذف المشروع.'
            : 'Project deleted.',
      colStatus: language === 'fr' ? 'Statut' : language === 'ar' ? 'الحالة' : 'Status',
      colActions: language === 'fr' ? 'Actions' : language === 'ar' ? 'الإجراءات' : 'Actions',
      searchPlaceholder:
        language === 'fr'
          ? 'Rechercher par titre ou discipline…'
          : language === 'ar'
            ? 'ابحث بالعنوان أو التخصص…'
            : 'Search by title or discipline…',
      allStatuses:
        language === 'fr' ? 'Tous les statuts' : language === 'ar' ? 'كل الحالات' : 'All statuses',
      noMatchesTitle:
        language === 'fr'
          ? 'Aucun projet correspondant'
          : language === 'ar'
            ? 'لا توجد مشاريع مطابقة'
            : 'No matching projects',
      noMatchesBody:
        language === 'fr'
          ? 'Modifiez votre recherche ou le filtre de statut.'
          : language === 'ar'
            ? 'عدّل عبارة البحث أو مرشّح الحالة.'
            : 'Adjust your search query or status filter.',
      statusLabels: {
        draft: language === 'fr' ? 'Brouillon' : language === 'ar' ? 'مسودة' : 'Draft',
        active: language === 'fr' ? 'Actif' : language === 'ar' ? 'نشط' : 'Active',
        'in-review': language === 'fr' ? 'En revue' : language === 'ar' ? 'قيد المراجعة' : 'In Review',
        completed: language === 'fr' ? 'Terminé' : language === 'ar' ? 'مكتمل' : 'Completed',
        archived: language === 'fr' ? 'Archivé' : language === 'ar' ? 'مؤرشف' : 'Archived',
      } as Record<BackendProjectStatus, string>,
    }),
    [language],
  );

  const loadProjectsList = useCallback(async () => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await projectsApi.list({
        limit: 100,
        ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
      });
      setProjectsList(res.projects);
      setListLoaded(true);
    } catch (err) {
      setListError(err instanceof Error ? err.message : labels.loadError);
    } finally {
      setListLoading(false);
    }
  }, [labels.loadError, statusFilter]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projectsList;
    return projectsList.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subject ?? '').toLowerCase().includes(q),
    );
  }, [projectsList, searchQuery]);

  const openProjectWorkspace = useCallback(
    async (projectId: number) => {
      setWorkspaceLoading(true);
      setWorkspaceError(null);
      setActionError(null);
      setNotice(null);
      try {
        const { workspace } = await projectsApi.getWorkspace(projectId);
        const mappedStages = mapWorkspaceToStages(workspace);
        const mappedBrief = mapRecordToBrief(workspace.project);
        const stageKey = BACKEND_TO_STAGE[workspace.project.currentStage] ?? 'concept';

        dirtyStagesRef.current.clear();
        setActiveProjectId(workspace.project.id);
        setActiveProjectStatus(workspace.project.status);
        setProject({
          brief: mappedBrief,
          stages: mappedStages,
          lastSavedAt: formatWorkspaceDateTime(workspace.project.updatedAt, language),
          versionCounter: workspace.versions.length,
        });
        setVersions(mapVersionEntries(workspace.versions, mappedStages, language));
        setActiveStage(stageKey);
        setMode('workspace');
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          clearProjectIdQuery();
          setActiveProjectId(null);
          setProject(null);
          setMode('hub');
          setWorkspaceError(labels.missingProjectMsg);
          setActionError(labels.missingProjectMsg);
        } else {
          setWorkspaceError(err instanceof Error ? err.message : labels.loadError);
          setActionError(err instanceof Error ? err.message : labels.loadError);
        }
      } finally {
        setWorkspaceLoading(false);
      }
    },
    [language, labels.loadError, labels.missingProjectMsg],
  );

  useEffect(() => {
    void loadProjectsList();
  }, [loadProjectsList]);

  useEffect(() => {
    const rawId = params?.get('projectId');
    if (!rawId || !/^\d+$/.test(rawId)) return;
    if (!listLoaded || listLoading) return;

    const idNum = Number(rawId);
    if (statusFilter === 'all' && !listError && !projectsList.some((p) => p.id === idNum)) {
      clearProjectIdQuery();
      setActiveProjectId(null);
      setProject(null);
      setMode('hub');
      setActionError(labels.missingProjectMsg);
      return;
    }

    if (idNum !== activeProjectId || mode !== 'workspace') {
      void openProjectWorkspace(idNum);
    }
  }, [params, listLoaded, listLoading, listError, statusFilter, projectsList]); // eslint-disable-line react-hooks/exhaustive-deps

  const stageEvaluations = useMemo(() => {
    const stages = project?.stages ?? createEmptyStages();
    return WORKSPACE_STAGE_ORDER.reduce(
      (acc, id) => {
        acc[id] = evaluateStage(id, stages);
        return acc;
      },
      {} as Record<WorkspaceStageId, ReturnType<typeof evaluateStage>>,
    );
  }, [project?.stages]);

  const stageStatuses = useMemo(
    () =>
      WORKSPACE_STAGE_ORDER.reduce(
        (acc, id) => {
          acc[id] = stageEvaluations[id].status;
          return acc;
        },
        {} as Record<WorkspaceStageId, StageCompletionStatus>,
      ),
    [stageEvaluations],
  );

  const progress = useMemo(
    () => (project ? computeWorkspaceProgress(project.stages) : 0),
    [project],
  );

  const handleCreateProject = async (brief: ProjectBriefData) => {
    if (creating) return;
    setCreating(true);
    setCreateError(null);
    try {
      const emptyStages = createEmptyStages();
      const { project: created } = await projectsApi.create({
        title: brief.title,
        subject: brief.discipline,
        description: brief.description,
        targetAudience: brief.targetAudience,
        educationLevel: brief.learnerLevel,
        learnerCount: Number(brief.learnerCount) || 0,
        deliveryFormat: toBackendFormat(brief.deliveryFormat),
        duration: brief.duration,
        instructionLanguage: brief.instructionLanguage,
        educationalContext: brief.countryContext,
        prerequisites: brief.prerequisites,
        availableResources: brief.availableResources,
        learningConstraints: brief.constraints,
        status: 'draft',
        progressPercent: 0,
        currentStage: 'concept',
        conceptData: { stages: emptyStages },
      });

      await loadProjectsList();
      dirtyStagesRef.current.clear();
      setActiveProjectId(created.id);
      setActiveProjectStatus(created.status);
      setProject({
        brief,
        stages: emptyStages,
        lastSavedAt: formatWorkspaceDateTime(created.updatedAt, language),
        versionCounter: 0,
      });
      setVersions([]);
      setActiveStage('concept');
      setNotice(wt.nav.savedToast);
      setMode('workspace');
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create project.');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveAndContinue = async () => {
    if (!project || !activeProjectId || saving) return;
    setSaving(true);
    setActionError(null);
    try {
      const stageTitle = wt.stages[activeStage].title;
      const computedProgress = computeWorkspaceProgress(project.stages);
      const nextStatus: BackendProjectStatus =
        computedProgress >= 100 ? 'completed' : computedProgress > 0 ? 'active' : 'draft';

      const idx = WORKSPACE_STAGE_ORDER.indexOf(activeStage);
      const nextStage =
        idx < WORKSPACE_STAGE_ORDER.length - 1 ? WORKSPACE_STAGE_ORDER[idx + 1] : activeStage;

      const dirtyStages = new Set<WorkspaceStageId>(dirtyStagesRef.current);
      dirtyStages.add(activeStage);

      const { version, workspace } = await projectsApi.syncWorkspace(activeProjectId, {
        status: nextStatus,
        progressPercent: computedProgress,
        currentStage: STAGE_TO_BACKEND[nextStage],
        versionLabel: stageTitle,
        dirtyStages: Array.from(dirtyStages),
        brief: {
          targetAudience: project.brief.targetAudience,
          constraints: project.brief.constraints,
          availableResources: project.brief.availableResources,
        },
        stages: project.stages as unknown as Record<string, unknown>,
      });

      dirtyStagesRef.current.clear();
      const hydratedStages = mapWorkspaceToStages(workspace);
      setActiveProjectStatus(workspace.project.status);
      setProject({
        brief: mapRecordToBrief(workspace.project),
        stages: hydratedStages,
        lastSavedAt: formatWorkspaceDateTime(version.createdAt, language),
        versionCounter: workspace.versions.length,
      });
      setVersions(mapVersionEntries(workspace.versions, hydratedStages, language));
      setNotice(wt.nav.savedToast);
      if (idx < WORKSPACE_STAGE_ORDER.length - 1) {
        setActiveStage(nextStage);
      }
      void loadProjectsList();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreVersion = async (entry: WorkspaceVersionEntry) => {
    if (!activeProjectId || saving) return;
    setSaving(true);
    setActionError(null);
    try {
      await versionsApi.restore(activeProjectId, Number(entry.id));
      await openProjectWorkspace(activeProjectId);
      setNotice(`${wt.history.restoredNotice} ${entry.versionNumber}`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to restore version.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicateProject = async (id: number) => {
    if (busyProjectId !== null) return;
    setBusyProjectId(id);
    setActionError(null);
    setNotice(null);
    try {
      await projectsApi.duplicate(id);
      await loadProjectsList();
      setNotice(labels.duplicatedMsg);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to duplicate project.');
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleArchiveProject = async (id: number) => {
    if (busyProjectId !== null) return;
    setBusyProjectId(id);
    setActionError(null);
    setNotice(null);
    try {
      await projectsApi.archive(id);
      await loadProjectsList();
      setNotice(labels.archivedMsg);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to archive project.');
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setActionError(null);
    setNotice(null);
    try {
      await projectsApi.remove(deleteTarget.id);
      if (activeProjectId === deleteTarget.id) {
        clearProjectIdQuery();
        setActiveProjectId(null);
        setProject(null);
        setMode('hub');
      }
      setDeleteTarget(null);
      await loadProjectsList();
      setNotice(labels.deletedMsg);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  if (mode === 'create') {
    return (
      <ProjectCreationForm
        onCancel={() => {
          setCreateError(null);
          setMode(project ? 'workspace' : 'hub');
        }}
        onCreate={(brief) => void handleCreateProject(brief)}
        submitting={creating}
        submitError={createError}
      />
    );
  }

  if (workspaceLoading) {
    return (
      <Card className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4">
          <Skeleton className="h-64 lg:col-span-3" />
          <Skeleton className="h-64 lg:col-span-6" />
          <Skeleton className="h-64 lg:col-span-3" />
        </div>
      </Card>
    );
  }

  if (mode === 'workspace' && project) {
    return (
      <div className="space-y-6">
        <WorkspaceHeader
          brief={project.brief}
          status={activeProjectStatus}
          statusLabel={labels.statusLabels[activeProjectStatus]}
          progress={progress}
          lastSavedAt={project.lastSavedAt}
          versionCount={versions.length}
          saving={saving}
          onOpenHistory={() => setHistoryOpen(true)}
          onOpenExport={() => setExportOpen(true)}
          onCloseWorkspace={() => {
            clearProjectIdQuery();
            setMode('hub');
            void loadProjectsList();
          }}
        />

        {actionError && (
          <Alert
            variant="error"
            title={actionError}
            dismissLabel={t.common.dismiss}
            onDismiss={() => setActionError(null)}
          />
        )}

        {notice && (
          <Alert
            variant="success"
            title={notice}
            dismissLabel={t.common.dismiss}
            onDismiss={() => setNotice(null)}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage Nav */}
          <div className="lg:col-span-3 lg:sticky lg:top-24">
            <WorkspaceStageNav
              activeStage={activeStage}
              stageStatuses={stageStatuses}
              onSelectStage={setActiveStage}
            />
          </div>

          {/* Main Work Area */}
          <div className="lg:col-span-6 min-w-0">
            <WorkspaceStageForms
              activeStage={activeStage}
              stages={project.stages}
              stageStatus={stageEvaluations[activeStage].status}
              onChangeStages={(stages) => {
                dirtyStagesRef.current.add(activeStage);
                setProject({ ...project, stages });
              }}
              onNavigateStage={setActiveStage}
              onSaveAndContinue={() => void handleSaveAndContinue()}
            />
          </div>

          {/* Right Contextual Guidance Panel */}
          <div className="lg:col-span-3 lg:sticky lg:top-24">
            <StageGuidancePanel
              activeStage={activeStage}
              missingFields={stageEvaluations[activeStage].missingFields}
              experienceLevel={experienceLevel}
              onChangeExperienceLevel={setExperienceLevel}
            />
          </div>
        </div>

        <VersionHistoryPanel
          isOpen={historyOpen}
          onClose={() => setHistoryOpen(false)}
          versions={versions}
          onRestore={(entry) => void handleRestoreVersion(entry)}
        />

        <ExportBlueprintModal
          isOpen={exportOpen}
          onClose={() => setExportOpen(false)}
          projectId={activeProjectId}
          brief={project.brief}
          stages={project.stages}
        />
      </div>
    );
  }

  /* Hub View — Live PostgreSQL Projects List */
  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {wt.hub.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-[65ch]">{wt.hub.subtitle}</p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            setCreateError(null);
            setMode('create');
          }}
          startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          {wt.hub.createBtn}
        </Button>
      </header>

      {(listError || workspaceError || actionError) && (
        <Alert
          variant="error"
          title={labels.loadError}
          dismissLabel={t.common.dismiss}
          onDismiss={() => {
            setListError(null);
            setWorkspaceError(null);
            setActionError(null);
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{listError || workspaceError || actionError}</span>
            <Button variant="outline" size="sm" onClick={() => void loadProjectsList()}>
              {labels.retry}
            </Button>
          </div>
        </Alert>
      )}

      {notice && (
        <Alert
          variant="success"
          title={notice}
          dismissLabel={t.common.dismiss}
          onDismiss={() => setNotice(null)}
        />
      )}

      {!listLoading && (projectsList.length > 0 || statusFilter !== 'all' || searchQuery.trim()) && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              aria-label={labels.searchPlaceholder}
              placeholder={labels.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
          <div className="sm:w-52">
            <Select
              aria-label={labels.colStatus}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as BackendProjectStatus | 'all')}
              options={[
                { value: 'all', label: labels.allStatuses },
                { value: 'draft', label: labels.statusLabels.draft },
                { value: 'active', label: labels.statusLabels.active },
                { value: 'in-review', label: labels.statusLabels['in-review'] },
                { value: 'completed', label: labels.statusLabels.completed },
                { value: 'archived', label: labels.statusLabels.archived },
              ]}
            />
          </div>
        </div>
      )}

      {listLoading ? (
        <Card className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-4/5" />
        </Card>
      ) : listError && projectsList.length === 0 ? null : projectsList.length === 0 && statusFilter === 'all' ? (
        <EmptyState
          icon={<FolderPlus className="h-6 w-6" aria-hidden="true" />}
          title={wt.hub.emptyTitle}
          description={wt.hub.emptyBody}
          action={
            <Button
              variant="primary"
              onClick={() => {
                setCreateError(null);
                setMode('create');
              }}
              startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              {wt.hub.createBtn}
            </Button>
          }
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title={labels.noMatchesTitle}
          description={labels.noMatchesBody}
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70">
                  <th className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)]">
                    {wt.creation.fields.title}
                  </th>
                  <th className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)]">
                    {wt.creation.fields.discipline}
                  </th>
                  <th className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)]">
                    {labels.colStatus}
                  </th>
                  <th className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)] min-w-[140px]">
                    {wt.header.progressLabel}
                  </th>
                  <th className="px-5 py-3 text-end text-xs font-semibold text-[var(--text-secondary)]">
                    {labels.colActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredProjects.map((item) => {
                  const isBusy = busyProjectId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[var(--bg-surface-subtle)]/35 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {item.title}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-[var(--text-secondary)] whitespace-nowrap">
                        {item.subject || '—'}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <Badge variant={statusBadgeVariant(item.status)}>
                          {labels.statusLabels[item.status] ?? item.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <ProgressBar value={item.progressPercent ?? 0} showValue tone="teal" />
                      </td>
                      <td className="px-5 py-3.5 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="teal"
                            size="sm"
                            disabled={isBusy}
                            startIcon={<FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                            onClick={() => void openProjectWorkspace(item.id)}
                          >
                            {labels.open}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isBusy}
                            title={labels.duplicate}
                            aria-label={labels.duplicate}
                            onClick={() => void handleDuplicateProject(item.id)}
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          {item.status !== 'archived' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isBusy}
                              title={labels.archive}
                              aria-label={labels.archive}
                              onClick={() => void handleArchiveProject(item.id)}
                            >
                              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isBusy}
                            title={labels.delete}
                            aria-label={labels.delete}
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-[var(--status-error-fg)]" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title={labels.deleteTitle}
        description={deleteTarget?.title}
        closeLabel={t.common.close}
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              {t.common.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={() => void handleConfirmDelete()}
              disabled={deleting}
            >
              {labels.confirmDelete}
            </Button>
          </div>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">{labels.deleteBody}</p>
      </Modal>
    </div>
  );
}
