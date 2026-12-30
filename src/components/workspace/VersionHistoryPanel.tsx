import { History, RotateCcw } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { WORKSPACE_TRANSLATIONS } from '../../i18n/workspaceTranslations.ts';
import type { WorkspaceVersionEntry } from '../../types/workspace.ts';
import { Button, EmptyState, Modal } from '../ui/index.ts';

interface VersionHistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  versions: WorkspaceVersionEntry[];
  onRestore: (entry: WorkspaceVersionEntry) => void;
}

export function VersionHistoryPanel({
  isOpen,
  onClose,
  versions,
  onRestore,
}: VersionHistoryPanelProps) {
  const { language, t } = usePreferences();
  const h = WORKSPACE_TRANSLATIONS[language].history;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={h.title}
      description={h.description}
      closeLabel={t.common.close}
      size="lg"
      footer={
        <Button variant="outline" onClick={onClose}>
          {t.common.close}
        </Button>
      }
    >
      <div className="space-y-4">
        {versions.length === 0 ? (
          <EmptyState
            icon={<History className="h-6 w-6" aria-hidden="true" />}
            title={h.emptyTitle}
            description={h.emptyBody}
            className="py-8"
          />
        ) : (
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70">
                  <th className="px-4 py-2.5 text-start text-xs font-semibold text-[var(--text-secondary)]">
                    {h.colVersion}
                  </th>
                  <th className="px-4 py-2.5 text-start text-xs font-semibold text-[var(--text-secondary)]">
                    {h.colDate}
                  </th>
                  <th className="px-4 py-2.5 text-start text-xs font-semibold text-[var(--text-secondary)]">
                    {h.colDescription}
                  </th>
                  <th className="px-4 py-2.5 text-end text-xs font-semibold text-[var(--text-secondary)]">
                    {h.colAction}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {versions.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3 font-mono tabular-nums text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {entry.versionNumber}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      <div>{entry.description}</div>
                      {entry.summary && (
                        <div className="mt-1 font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                          {entry.summary.completedStages}/9 · LO:{entry.summary.objectives} · M:{entry.summary.modules} · ACT:{entry.summary.activities} · ASM:{entry.summary.assessments}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => {
                          onRestore(entry);
                          onClose();
                        }}
                      >
                        {h.restoreBtn}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-[11px] text-[var(--text-muted)]">{h.sessionNote}</p>
      </div>
    </Modal>
  );
}
