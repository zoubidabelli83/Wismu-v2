import { Calendar, Plus } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations.ts';
import type { RouteId } from '../../types/navigation.ts';
import { Button } from '../ui/index.ts';

interface DashboardHeaderProps {
  userDisplayName: string | null;
  isAuthenticated: boolean;
  onCreateProject: () => void;
  onNavigate: (route: RouteId) => void;
}

export function DashboardHeader({
  userDisplayName,
  isAuthenticated,
  onCreateProject,
  onNavigate,
}: DashboardHeaderProps) {
  const { language } = usePreferences();
  const dt = DASHBOARD_TRANSLATIONS[language];

  const localeTag = language === 'ar' ? 'ar' : language === 'fr' ? 'fr-FR' : 'en-GB';
  const formattedDate = new Intl.DateTimeFormat(localeTag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const heading =
    isAuthenticated && userDisplayName
      ? dt.header.welcomeAuthenticated.replace('{name}', userDisplayName)
      : dt.header.welcomeUnauthenticated;

  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[var(--border-subtle)]">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-muted)]">
          <span className="font-medium text-[var(--brand-secondary)]">{dt.header.kicker}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <time dateTime={new Date().toISOString().slice(0, 10)}>{formattedDate}</time>
          </span>
        </div>

        <h1 className="text-2xl sm:text-[2rem] font-semibold tracking-[-0.02em] text-[var(--text-primary)] leading-tight">
          {heading}
        </h1>

        {!isAuthenticated && (
          <p className="text-sm text-[var(--text-secondary)] max-w-[65ch] leading-relaxed">
            {dt.header.subtitleUnauthenticated}{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-semibold text-[var(--brand-secondary)] hover:underline cursor-pointer"
            >
              {dt.header.signInLink}
            </button>
          </p>
        )}
      </div>

      <div className="shrink-0">
        <Button
          variant="primary"
          size="lg"
          onClick={onCreateProject}
          startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          {dt.header.createProjectBtn}
        </Button>
      </div>
    </header>
  );
}
