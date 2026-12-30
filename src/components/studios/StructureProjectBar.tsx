import { FolderKanban, RefreshCw } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import type { ProjectRecord } from '../../services/api/wismuApi.ts';
import { Badge, Button, Select } from '../ui/index.ts';
import { pickText } from './studioHelpers.ts';

interface StructureProjectBarProps {
  projects: ProjectRecord[];
  selectedProjectId: number | null;
  loading: boolean;
  onSelectProject: (projectId: number) => void;
  onRefresh: () => void;
  onGoToProjects: () => void;
  validationStatus?: 'unvalidated' | 'needs_review' | 'validated' | 'ready';
}

export function StructureProjectBar({
  projects,
  selectedProjectId,
  loading,
  onSelectProject,
  onRefresh,
  onGoToProjects,
  validationStatus,
}: StructureProjectBarProps) {
  const { language } = usePreferences();

  const statusBadge = (() => {
    if (!validationStatus) return null;
    if (validationStatus === 'validated' || validationStatus === 'ready') {
      return (
        <Badge variant="success">
          {pickText(language, {
            en: validationStatus === 'validated' ? 'Validated' : 'Ready',
            fr: validationStatus === 'validated' ? 'Validé' : 'Prêt',
            ar: validationStatus === 'validated' ? 'تم التحقق' : 'جاهز',
          })}
        </Badge>
      );
    }
    if (validationStatus === 'needs_review') {
      return (
        <Badge variant="warning">
          {pickText(language, {
            en: 'Needs review',
            fr: 'À réviser',
            ar: 'يحتاج مراجعة',
          })}
        </Badge>
      );
    }
    return (
      <Badge variant="neutral">
        {pickText(language, {
          en: 'Unvalidated',
          fr: 'Non validé',
          ar: 'غير مُتحقّق بعد',
        })}
      </Badge>
    );
  })();

  if (!loading && projects.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
          <FolderKanban className="h-4 w-4 text-[var(--brand-secondary)]" aria-hidden="true" />
          <span>
            {pickText(language, {
              en: 'Create a learning project first to save approved instructional design work.',
              fr: 'Créez d’abord un projet d’apprentissage pour enregistrer votre conception.',
              ar: 'أنشئ مشروعاً تعليمياً أولاً لحفظ مخرجات التصميم المعتمدة.',
            })}
          </span>
        </div>
        <Button type="button" size="sm" variant="primary" onClick={onGoToProjects}>
          {pickText(language, {
            en: 'Open Projects',
            fr: 'Ouvrir les projets',
            ar: 'فتح المشاريع',
          })}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-end justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
      <div className="flex flex-wrap items-end gap-3 flex-1 min-w-[220px]">
        <div className="w-full sm:w-80">
          <Select
            label={pickText(language, {
              en: 'Active learning project',
              fr: 'Projet d’apprentissage actif',
              ar: 'المشروع التعليمي النشط',
            })}
            value={selectedProjectId ? String(selectedProjectId) : ''}
            onChange={(e) => {
              const id = Number(e.target.value);
              if (Number.isInteger(id) && id > 0) {
                onSelectProject(id);
              }
            }}
            disabled={loading || projects.length === 0}
            options={projects.map((p) => ({
              value: String(p.id),
              label: p.title,
            }))}
          />
        </div>
        <div className="flex items-center gap-2 pb-1.5">
          {statusBadge}
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onRefresh}
        disabled={loading}
        startIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />}
      >
        {pickText(language, { en: 'Refresh', fr: 'Actualiser', ar: 'تحديث' })}
      </Button>
    </div>
  );
}
