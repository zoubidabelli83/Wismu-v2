import { ArrowLeft, ArrowRight, CheckCircle2, Clock, FolderKanban } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { SIDEBAR_GROUPS } from '../../data/studios.ts';
import { ROUTE_PATHS } from '../../hooks/useHashRouter.ts';
import { formatLocaleTime } from '../../i18n/index.ts';
import type { PillarId, RouteId, SidebarRouteId } from '../../types/navigation.ts';
import { ROUTE_ICONS } from '../layout/navIcons.ts';
import { Alert, Badge, Button } from '../ui/index.ts';

export type StudioRouteId =
  | 'concept'
  | 'needs-analysis'
  | 'objectives'
  | 'architect'
  | 'methodology'
  | 'content'
  | 'activity'
  | 'assessment'
  | 'resources'
  | 'quality'
  | 'feedback'
  | 'improvement'
  | 'presence';

interface StudioLayoutProps {
  studioId: StudioRouteId;
  pillar: PillarId;
  title: string;
  description: string;
  onNavigate: (route: RouteId) => void;
  lastSavedAt?: Date | null;
  headerActions?: ReactNode;
  children: ReactNode;
}

const CONNECTED_STUDIOS = new Set<StudioRouteId>([
  'concept',
  'needs-analysis',
  'objectives',
  'architect',
  'methodology',
  'content',
  'activity',
  'assessment',
  'resources',
  'quality',
  'feedback',
  'improvement',
  'presence',
]);

export function StudioLayout({
  studioId,
  pillar,
  title,
  description,
  onNavigate,
  lastSavedAt,
  headerActions,
  children,
}: StudioLayoutProps) {
  const { t, studioT, language, dir } = usePreferences();
  const Icon = ROUTE_ICONS[studioId];
  const pillarLabel = t.sidebar.groups[pillar];
  const group = SIDEBAR_GROUPS.find((g) => g.pillar === pillar);
  const siblingStudios: SidebarRouteId[] = group ? group.items : [];
  const isConnected = CONNECTED_STUDIOS.has(studioId);
  const connectedBadgeLabel =
    language === 'fr'
      ? 'Connecté à PostgreSQL'
      : language === 'ar'
        ? 'متصل بـ PostgreSQL'
        : 'Connected to PostgreSQL';
  const savedLabel =
    language === 'fr'
      ? 'Enregistré à'
      : language === 'ar'
        ? 'تم الحفظ عند'
        : 'Saved at';

  return (
    <div className="space-y-8">
      {/* Studio header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-semibold uppercase tracking-[0.06em] text-[var(--brand-secondary)]">
            {pillarLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="bidi-ltr font-mono">
            {ROUTE_PATHS[studioId]}
          </span>
          <span aria-hidden="true">·</span>
          {isConnected ? (
            <Badge variant="teal" icon={<CheckCircle2 className="h-3 w-3" aria-hidden="true" />}>
              {connectedBadgeLabel}
            </Badge>
          ) : (
            <Badge variant="warning" icon={<Clock className="h-3 w-3" aria-hidden="true" />}>
              {studioT.layout.inMemoryBadge}
            </Badge>
          )}
          {lastSavedAt && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--status-success-fg)] font-medium tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isConnected ? savedLabel : studioT.layout.updatedLocallyPrefix}</span>
                <span dir="ltr" className="bidi-ltr">
                  {formatLocaleTime(lastSavedAt, language)}
                </span>
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-secondary)] shadow-[var(--shadow-xs)]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                <span dir="auto" className="bidi-isolate">
                  {title}
                </span>
              </h1>
              <p className="mt-1.5 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {headerActions}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('projects')}
              startIcon={<FolderKanban className="h-4 w-4" aria-hidden="true" />}
            >
              {studioT.layout.myProjects}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('overview')}
              startIcon={
                <ArrowLeft
                  className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
              }
            >
              {studioT.layout.backToDashboard}
            </Button>
          </div>
        </div>
      </header>

      {/* Sibling studio navigation strip within the same pillar */}
      {siblingStudios.length > 1 && (
        <nav
          aria-label={pillarLabel}
          className="flex flex-wrap items-center gap-1.5 pb-4 border-b border-[var(--border-subtle)]"
        >
          {siblingStudios.map((id) => {
            const SiblingIcon = ROUTE_ICONS[id];
            const isActive = id === studioId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-[var(--radius-md)] border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] text-[var(--wismu-navy-900)] dark:bg-[var(--wismu-teal-900)]/45 dark:text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                <SiblingIcon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-[var(--brand-secondary)]' : 'text-[var(--text-muted)]'
                  }`}
                  aria-hidden="true"
                />
                <span dir="auto" className="bidi-isolate">
                  {t.nav[id as keyof typeof t.nav]}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Honest frontend-only notice only for studios not yet connected to PostgreSQL */}
      {!isConnected && (
        <Alert variant="info" title={studioT.layout.frontendOnlyTitle}>
          {studioT.layout.frontendOnlyBody}
        </Alert>
      )}

      {/* Main studio content */}
      <main className="space-y-6">{children}</main>

      {/* Footer sibling quick link strip */}
      {siblingStudios.length > 1 && (
        <section className="space-y-3 pt-6 border-t border-[var(--border-subtle)]">
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            {studioT.layout.otherStudiosPrefix} {pillarLabel}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {siblingStudios
              .filter((id) => id !== studioId)
              .map((relId) => {
                const RelIcon = ROUTE_ICONS[relId];
                return (
                  <button
                    key={relId}
                    type="button"
                    onClick={() => onNavigate(relId)}
                    className="group flex items-center justify-between gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3 text-start shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)]/40 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <RelIcon
                        className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--brand-secondary)] transition-colors"
                        aria-hidden="true"
                      />
                      <span dir="auto" className="bidi-isolate text-sm font-medium text-[var(--text-primary)] truncate">
                        {t.nav[relId as keyof typeof t.nav]}
                      </span>
                    </span>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--brand-secondary)] transition-colors ${
                        dir === 'rtl' ? 'scale-x-[-1]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
}
