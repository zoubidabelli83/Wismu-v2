import { ArrowRight, CheckCircle2, Compass, FolderPlus } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations.ts';
import type { LearningProjectSummary, ProjectStatus } from '../../types/dashboard.ts';
import type { RouteId } from '../../types/navigation.ts';
import {
  Badge,
  Button,
  Card,
  ProgressBar,
  Skeleton,
  type BadgeVariant,
} from '../ui/index.ts';

interface RecentProjectsSectionProps {
  projects: LearningProjectSummary[];
  loading?: boolean;
  onCreateProject: () => void;
  onOpenProject: (projectId: string) => void;
  onNavigate: (route: RouteId) => void;
}

const STATUS_BADGE_VARIANT: Record<ProjectStatus, BadgeVariant> = {
  draft: 'neutral',
  active: 'teal',
  review: 'warning',
  completed: 'success',
  archived: 'neutral',
};

export function RecentProjectsSection({
  projects,
  loading = false,
  onCreateProject,
  onOpenProject,
  onNavigate,
}: RecentProjectsSectionProps) {
  const { language, dir } = usePreferences();
  const dt = DASHBOARD_TRANSLATIONS[language];

  return (
    <section aria-labelledby="dashboard-recent-projects" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <h2
            id="dashboard-recent-projects"
            className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
          >
            {dt.recentProjects.title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">{dt.recentProjects.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer whitespace-nowrap w-fit"
        >
          <span>{dt.recentProjects.viewAll}</span>
          <ArrowRight
            className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {loading ? (
        <Card className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-4/5" />
        </Card>
      ) : projects.length === 0 ? (
        /* 7. Encouraging Onboarding Empty State */
        <Card className="border-dashed border-[var(--border-default)] p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--wismu-navy-50)] text-[var(--wismu-navy-800)] dark:bg-[var(--wismu-navy-800)]/60 dark:text-[#b5cce8]">
                <FolderPlus className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                  {dt.emptyState.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] max-w-[56ch]">
                  {dt.emptyState.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button variant="primary" onClick={onCreateProject}>
                  {dt.emptyState.primaryCta}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate('architect')}
                  startIcon={<Compass className="h-4 w-4" aria-hidden="true" />}
                >
                  {dt.emptyState.secondaryCta}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-s border-[var(--border-subtle)] pt-6 lg:pt-0 lg:ps-8 space-y-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {dt.emptyState.checklistTitle}
              </p>
              <ol className="space-y-2.5">
                {dt.emptyState.checklist.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] leading-relaxed"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-secondary)]"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="sr-only">{idx + 1}. </span>
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70">
                  <th
                    scope="col"
                    className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                  >
                    {dt.recentProjects.columns.project}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                  >
                    {dt.recentProjects.columns.discipline}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                  >
                    {dt.recentProjects.columns.audience}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                  >
                    {dt.recentProjects.columns.status}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                  >
                    {dt.recentProjects.columns.updated}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-start text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap min-w-[140px]"
                  >
                    {dt.recentProjects.columns.progress}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-end text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                  >
                    {dt.recentProjects.columns.action}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-[var(--bg-surface-subtle)]/35 transition-colors"
                  >
                    <td className="px-5 py-3.5 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {project.title}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[var(--text-secondary)] whitespace-nowrap">
                      {project.discipline}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[var(--text-secondary)] whitespace-nowrap">
                      {project.targetAudience}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Badge variant={STATUS_BADGE_VARIANT[project.status]}>
                        {dt.recentProjects.status[project.status]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                      {project.updatedAt}
                    </td>
                    <td className="px-5 py-3.5">
                      <ProgressBar value={project.progressPercent} showValue tone="teal" />
                    </td>
                    <td className="px-5 py-3.5 text-end whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenProject(project.id)}
                      >
                        {dt.recentProjects.openProject}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </section>
  );
}
