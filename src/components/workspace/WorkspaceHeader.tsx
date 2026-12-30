import { ArrowLeft, Download, History } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { WORKSPACE_TRANSLATIONS } from '../../i18n/workspaceTranslations.ts';
import type { BackendProjectStatus } from '../../services/api/wismuApi.ts';
import type { ProjectBriefData } from '../../types/workspace.ts';
import { Badge, Button, ProgressBar, type BadgeVariant } from '../ui/index.ts';

interface WorkspaceHeaderProps {
  brief: ProjectBriefData;
  status?: BackendProjectStatus;
  statusLabel?: string;
  progress: number;
  lastSavedAt: string | null;
  versionCount: number;
  saving?: boolean;
  onOpenHistory: () => void;
  onOpenExport: () => void;
  onCloseWorkspace: () => void;
}

function getStatusVariant(status?: BackendProjectStatus): BadgeVariant {
  switch (status) {
    case 'active':
      return 'teal';
    case 'in-review':
      return 'warning';
    case 'completed':
      return 'success';
    case 'archived':
      return 'neutral';
    default:
      return 'warning';
  }
}

export function WorkspaceHeader({
  brief,
  status,
  statusLabel,
  progress,
  lastSavedAt,
  versionCount,
  saving = false,
  onOpenHistory,
  onOpenExport,
  onCloseWorkspace,
}: WorkspaceHeaderProps) {
  const { language, dir } = usePreferences();
  const wt = WORKSPACE_TRANSLATIONS[language];
  const savingLabel =
    language === 'fr' ? 'Synchronisation…' : language === 'ar' ? 'جارٍ الحفظ…' : 'Saving…';

  return (
    <header className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <button
              type="button"
              onClick={onCloseWorkspace}
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <ArrowLeft
                className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
              <span>{wt.header.closeBtn}</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>{brief.discipline}</span>
            <span aria-hidden="true">·</span>
            <span>{wt.creation.deliveryFormats[brief.deliveryFormat]}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
              {brief.title}
            </h1>
            <Badge variant={getStatusVariant(status)}>
              {statusLabel ?? wt.header.statusDraft}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
            <span className="font-mono tabular-nums">
              {wt.header.lastSavedPrefix} {lastSavedAt ?? wt.header.notSavedYet}
            </span>
            <span aria-hidden="true">·</span>
            <span>{saving ? savingLabel : wt.header.saveStatusMemory}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenHistory}
            startIcon={<History className="h-4 w-4" aria-hidden="true" />}
          >
            <span>
              {wt.header.historyBtn}
              {versionCount > 0 ? ` (${versionCount})` : ''}
            </span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenExport}
            startIcon={<Download className="h-4 w-4" aria-hidden="true" />}
          >
            {wt.header.exportBtn}
          </Button>
        </div>
      </div>

      <ProgressBar value={progress} label={wt.header.progressLabel} showValue tone="teal" />
    </header>
  );
}
