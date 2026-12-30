import { ArrowRight } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { QUICK_ACCESS_STUDIOS } from '../../data/dashboardDefaults.ts';
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations.ts';
import type { RouteId } from '../../types/navigation.ts';
import { ROUTE_ICONS } from '../layout/navIcons.ts';

interface QuickAccessGridProps {
  onNavigate: (route: RouteId) => void;
}

export function QuickAccessGrid({ onNavigate }: QuickAccessGridProps) {
  const { language, t, dir } = usePreferences();
  const dt = DASHBOARD_TRANSLATIONS[language];

  return (
    <section aria-labelledby="dashboard-quick-access-heading" className="space-y-4">
      <div className="space-y-1">
        <h2
          id="dashboard-quick-access-heading"
          className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
        >
          {dt.quickAccess.title}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">{dt.quickAccess.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {QUICK_ACCESS_STUDIOS.map((item) => {
          const Icon = ROUTE_ICONS[item.id];
          const label = t.nav[item.id as keyof typeof t.nav];
          const description =
            dt.quickAccess.descriptions[item.id as keyof typeof dt.quickAccess.descriptions];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="group flex items-start gap-3.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-start shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)]/40 transition-colors cursor-pointer"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] text-[var(--brand-secondary)] group-hover:bg-[var(--wismu-teal-50)] dark:group-hover:bg-[var(--wismu-teal-900)]/55 transition-colors">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {label}
                  </h3>
                  <ArrowRight
                    className={`h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--brand-secondary)] transition-colors ${
                      dir === 'rtl' ? 'scale-x-[-1]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
