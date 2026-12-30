import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations.ts';
import type { RouteId } from '../../types/navigation.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/index.ts';

interface GuidanceAreaProps {
  onNavigate: (route: RouteId) => void;
}

export function GuidanceArea({ onNavigate }: GuidanceAreaProps) {
  const { language, dir } = usePreferences();
  const dt = DASHBOARD_TRANSLATIONS[language];

  return (
    <section aria-labelledby="dashboard-guidance-heading" className="space-y-4">
      <div className="space-y-1">
        <h2
          id="dashboard-guidance-heading"
          className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
        >
          {dt.guidance.title}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">{dt.guidance.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="flex flex-col h-full">
          <CardHeader>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--wismu-teal-50)] text-[var(--brand-secondary)] dark:bg-[var(--wismu-teal-900)]/55 dark:text-[#98e1e6]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="warning">{dt.guidance.plannedLabel}</Badge>
            </div>
            <CardTitle>{dt.guidance.assistantTitle}</CardTitle>
            <CardDescription>{dt.guidance.assistantDescription}</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('concept')}
              endIcon={
                <ArrowRight
                  className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
              }
            >
              {dt.guidance.assistantAction}
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-full">
          <CardHeader>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-accent-soft)] text-[var(--brand-accent)] dark:text-[#ecd08f]">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="warning">{dt.guidance.plannedLabel}</Badge>
            </div>
            <CardTitle>{dt.guidance.coachTitle}</CardTitle>
            <CardDescription>{dt.guidance.coachDescription}</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('presence')}
              endIcon={
                <ArrowRight
                  className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
              }
            >
              {dt.guidance.coachAction}
            </Button>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-[var(--text-muted)]">{dt.guidance.serverNotice}</p>
    </section>
  );
}
