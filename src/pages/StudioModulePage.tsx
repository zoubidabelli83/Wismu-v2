import { ArrowLeft, ArrowRight, CheckSquare, Clock, Layers } from 'lucide-react';
import { useState } from 'react';
import { ROUTE_ICONS } from '../components/layout/navIcons.ts';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Tabs,
} from '../components/ui/index.ts';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { getRelatedStudios, STUDIOS_METADATA } from '../data/studios.ts';
import { ROUTE_PATHS } from '../hooks/useHashRouter.ts';
import type { RouteId, SidebarRouteId } from '../types/navigation.ts';

interface StudioModulePageProps {
  studioId: Exclude<SidebarRouteId, 'overview' | 'settings'>;
  onNavigate: (route: RouteId) => void;
}

export function StudioModulePage({ studioId, onNavigate }: StudioModulePageProps) {
  const { t, language, dir } = usePreferences();
  const [activeTab, setActiveTab] = useState<'scope' | 'prerequisites'>('scope');

  const meta = STUDIOS_METADATA[studioId];
  const Icon = ROUTE_ICONS[studioId];
  const related = getRelatedStudios(studioId);
  const title = t.nav[studioId];

  if (!meta) {
    return null;
  }

  const pillarLabel = t.sidebar.groups[meta.pillar];

  return (
    <div className="space-y-8">
      {/* Header block */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>{pillarLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{ROUTE_PATHS[studioId]}</span>
          <span aria-hidden="true">·</span>
          <Badge variant="warning" icon={<Clock className="h-3 w-3" aria-hidden="true" />}>
            {t.common.developmentState}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-secondary)] shadow-[var(--shadow-xs)]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                {meta.plannedPhase[language]}
              </p>
            </div>
          </div>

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
            {t.common.backToOverview}
          </Button>
        </div>
      </header>

      {/* Honest development state alert */}
      <Alert variant="info" title={t.studioView.statusBannerTitle}>
        {t.studioView.statusBannerBody}
      </Alert>

      {/* Tabs */}
      <div className="space-y-6">
        <Tabs
          ariaLabel={title}
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'scope', label: t.studioView.tabOverview },
            { id: 'prerequisites', label: t.studioView.tabPrerequisites },
          ]}
        />

        {activeTab === 'scope' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>{t.studioView.purposeHeading}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {meta.purpose[language]}
                </p>

                <div className="border-t border-[var(--border-subtle)] pt-5">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
                    {t.studioView.capabilitiesHeading}
                  </h4>
                  <ul className="space-y-2.5">
                    {meta.capabilities[language].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] leading-relaxed"
                      >
                        <CheckSquare
                          className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-secondary)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-5">
              <EmptyState
                icon={<Icon className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
                title={t.studioView.emptyStateTitle}
                description={t.studioView.emptyStateBody}
                action={
                  <Button variant="secondary" size="sm" onClick={() => onNavigate('overview')}>
                    {t.studioView.emptyStateAction}
                  </Button>
                }
              />
            </div>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>{t.studioView.prerequisitesHeading}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {meta.prerequisites[language].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-[var(--text-secondary)] leading-relaxed"
                  >
                    <Layers
                      className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-accent)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                {t.studioView.noBackendNotice}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sibling navigation inside the same pillar */}
      {related.length > 0 && (
        <section className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {t.studioView.relatedModulesHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((relId) => {
              const RelIcon = ROUTE_ICONS[relId];
              return (
                <button
                  key={relId}
                  type="button"
                  onClick={() => onNavigate(relId)}
                  className="group flex items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-start shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <RelIcon
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--brand-secondary)] transition-colors"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {t.nav[relId as keyof typeof t.nav]}
                    </span>
                  </div>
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
