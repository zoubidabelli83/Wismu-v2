import {
  Clock,
  Eye,
  Lock,
  ShieldCheck,
  Upload,
  Video,
  Volume2,
  XCircle,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/index.ts';

const SIGNAL_ICONS = [Volume2, Eye, Video] as const;

export function FutureVideoAnalysisCard() {
  const { studioT } = usePreferences();
  const vp = studioT.presence.videoPreview;

  return (
    <div className="space-y-6">
      <Alert variant="warning" title={vp.alertTitle}>
        {vp.alertBody}
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="gold" icon={<Clock className="h-3 w-3" aria-hidden="true" />}>
                  {vp.roadmapBadge}
                </Badge>
              </div>
              <CardTitle>{vp.cardTitle}</CardTitle>
              <CardDescription>{vp.cardSubtitle}</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div
            aria-disabled="true"
            className="flex flex-col items-center justify-center rounded-[var(--radius-xl)] border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-surface-subtle)]/55 px-6 py-10 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] mb-3">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{vp.dropzoneTitle}</p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
              {vp.dropzoneBody}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled
                startIcon={<Video className="h-4 w-4" aria-hidden="true" />}
              >
                {vp.uploadButton}
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{vp.signalsHeading}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vp.signals.map((item, idx) => {
                const Icon = SIGNAL_ICONS[idx % SIGNAL_ICONS.length];
                return (
                  <div
                    key={item.title}
                    className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2"
                  >
                    <Icon className="h-5 w-5 text-[var(--brand-secondary)]" aria-hidden="true" />
                    <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 border-t border-[var(--border-subtle)]">
            <div className="lg:col-span-7 rounded-[var(--radius-lg)] border border-[var(--status-error-border)] bg-[var(--status-error-bg)]/50 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.05em] text-[var(--status-error-fg)]">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {vp.exclusionsHeading}
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)]">
                {vp.exclusions.map((line) => (
                  <li key={line} className="leading-relaxed">
                    • {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--brand-secondary)]" aria-hidden="true" />
                {vp.privacyHeading}
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                {vp.privacyItems.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--text-muted)]" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
