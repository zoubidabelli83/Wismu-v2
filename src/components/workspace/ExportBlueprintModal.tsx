import { Check, Copy, Download, FileText, FileType, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { WORKSPACE_TRANSLATIONS } from '../../i18n/workspaceTranslations.ts';
import { documentsApi, type DocumentExportFormat } from '../../services/api/wismuApi.ts';
import type { Language } from '../../types/navigation.ts';
import type { ProjectBriefData, WorkspaceStagesData } from '../../types/workspace.ts';
import { Alert, Button, Modal, Select } from '../ui/index.ts';

interface ExportBlueprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId?: number | null;
  brief: ProjectBriefData;
  stages: WorkspaceStagesData;
}

export function ExportBlueprintModal({
  isOpen,
  onClose,
  projectId,
  brief,
  stages,
}: ExportBlueprintModalProps) {
  const { language, t } = usePreferences();
  const em = WORKSPACE_TRANSLATIONS[language].exportModal;
  const [copied, setCopied] = useState(false);
  const [exportLanguage, setExportLanguage] = useState<Language>(language);
  const [downloadingFormat, setDownloadingFormat] = useState<DocumentExportFormat | null>(null);
  const [exportError, setExportError] = useState('');
  const [exportNotice, setExportNotice] = useState('');

  useEffect(() => {
    if (isOpen) {
      setExportLanguage(language);
      setExportError('');
      setExportNotice('');
    }
  }, [isOpen, language]);

  const jsonContent = JSON.stringify({ project: brief, stages }, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonContent);
    } catch {
      // Clipboard may be restricted in sandboxed iframe
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const slug = (brief.title || 'wismu-project')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'wismu-project'}-blueprint.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDocumentExport = async (format: DocumentExportFormat) => {
    if (!projectId || downloadingFormat) return;
    setDownloadingFormat(format);
    setExportError('');
    setExportNotice('');
    try {
      await documentsApi.exportBlueprint(projectId, format, { language: exportLanguage });
      setExportNotice(format === 'pdf' ? em.pdfSuccess : em.docxSuccess);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : em.exportError);
    } finally {
      setDownloadingFormat(null);
    }
  };

  const canExportDocument = Boolean(projectId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={em.title}
      description={em.description}
      closeLabel={t.common.close}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {em.close}
          </Button>
          <Button
            variant="secondary"
            onClick={handleCopy}
            startIcon={
              copied ? (
                <Check className="h-4 w-4 text-[var(--status-success-fg)]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )
            }
          >
            {copied ? em.copied : em.copyJson}
          </Button>
          <Button
            variant="primary"
            onClick={handleDownload}
            startIcon={<Download className="h-4 w-4" aria-hidden="true" />}
          >
            {em.downloadJson}
          </Button>
        </>
      }
    >
      <div className="max-h-[65vh] space-y-5 overflow-y-auto pe-1">
        <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {em.professionalSectionTitle}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {em.professionalSectionDescription}
            </p>
          </div>

          {!canExportDocument && (
            <Alert variant="warning" title={em.noticeTitleWarning}>
              {em.saveProjectFirst}
            </Alert>
          )}

          {exportError && (
            <Alert
              variant="error"
              title={em.noticeTitleError}
              onDismiss={() => setExportError('')}
            >
              {exportError}
            </Alert>
          )}

          {exportNotice && (
            <Alert
              variant="success"
              title={em.noticeTitleSuccess}
              onDismiss={() => setExportNotice('')}
            >
              {exportNotice}
            </Alert>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:w-48">
              <Select
                label={em.documentLanguageLabel}
                value={exportLanguage}
                disabled={!canExportDocument || downloadingFormat !== null}
                onChange={(event) => {
                  setExportLanguage(event.target.value as Language);
                  setExportError('');
                  setExportNotice('');
                }}
                options={[
                  { value: 'en', label: em.langEn },
                  { value: 'fr', label: em.langFr },
                  { value: 'ar', label: em.langAr },
                ]}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => void handleDocumentExport('pdf')}
                disabled={!canExportDocument || downloadingFormat !== null}
                aria-busy={downloadingFormat === 'pdf'}
                startIcon={
                  downloadingFormat === 'pdf' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  )
                }
              >
                {downloadingFormat === 'pdf' ? em.exportingPdf : em.downloadPdf}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void handleDocumentExport('docx')}
                disabled={!canExportDocument || downloadingFormat !== null}
                aria-busy={downloadingFormat === 'docx'}
                startIcon={
                  downloadingFormat === 'docx' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileType className="h-4 w-4" aria-hidden="true" />
                  )
                }
              >
                {downloadingFormat === 'docx' ? em.exportingDocx : em.downloadDocx}
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">{em.rawJsonLabel}</p>
          <pre className="max-h-64 overflow-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
            {jsonContent}
          </pre>
        </div>
      </div>
    </Modal>
  );
}
