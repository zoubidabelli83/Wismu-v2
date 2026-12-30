import { CheckCircle2, FolderKanban, Layers, Package } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations.ts';
import type { DashboardSummaryMetrics } from '../../types/dashboard.ts';
import { Card, Skeleton } from '../ui/index.ts';

interface MetricSummaryGridProps {
  metrics: DashboardSummaryMetrics;
  loading?: boolean;
  isConnected?: boolean;
}

export function MetricSummaryGrid({
  metrics,
  loading = false,
  isConnected = false,
}: MetricSummaryGridProps) {
  const { language } = usePreferences();
  const dt = DASHBOARD_TRANSLATIONS[language];

  const items = [
    {
      key: 'total',
      label: dt.metrics.totalProjects,
      value: metrics.totalProjects,
      Icon: FolderKanban,
    },
    {
      key: 'active',
      label: dt.metrics.activeProjects,
      value: metrics.activeProjects,
      Icon: Layers,
    },
    {
      key: 'completed',
      label: dt.metrics.completedProjects,
      value: metrics.completedProjects,
      Icon: CheckCircle2,
    },
    {
      key: 'resources',
      label: dt.metrics.resourcesCreated,
      value: metrics.resourcesCreated,
      Icon: Package,
    },
  ];

  return (
    <section aria-labelledby="dashboard-metrics-heading" className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <h2
          id="dashboard-metrics-heading"
          className="text-sm font-semibold text-[var(--text-primary)]"
        >
          {dt.metrics.sectionTitle}
        </h2>
        {!isConnected && (
          <p className="text-xs text-[var(--text-muted)]">{dt.metrics.notConnectedNote}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map(({ key, label, value, Icon }) => (
          <Card key={key} padding="sm" className="flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-medium text-[var(--text-secondary)] leading-snug">
                {label}
              </span>
              <Icon
                className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                aria-hidden="true"
              />
            </div>

            {loading ? (
              <div className="space-y-1.5">
                <Skeleton className="h-7 w-14" />
                <Skeleton className="h-3 w-24" />
              </div>
            ) : (
              <div>
                <p className="text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)] leading-none">
                  {value === null ? '—' : value}
                </p>
                {value === null && (
                  <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                    {dt.metrics.awaitingBackend}
                  </p>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
