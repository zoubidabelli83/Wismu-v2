import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Cloud,
  Copy,
  Download,
  FileText,
  FolderOpen,
  HardDrive,
  Library,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { pickText } from '../components/studios/studioHelpers.ts';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Modal,
  Select,
  SkeletonCard,
  Tabs,
} from '../components/ui/index.ts';
import { usePreferences } from '../context/PreferencesContext.tsx';
import {
  KNOWLEDGE_CATEGORY_BADGE,
  KNOWLEDGE_CATEGORY_LABELS,
  KNOWLEDGE_ENTRIES,
  KNOWLEDGE_TEMPLATES,
  TEMPLATE_CATEGORY_LABELS,
  type KnowledgeCategory,
  type KnowledgeEntry,
  type KnowledgeTemplate,
  type TemplateCategory,
} from '../data/knowledgeLibrary.ts';
import { ROUTE_PATHS } from '../hooks/useHashRouter.ts';
import {
  documentsApi,
  filesApi,
  projectsApi,
  resourcesApi,
  resourceStudioApi,
  type DocumentExportFormat,
  type FileRecord,
  type ProjectRecord,
  type ResourceRecord,
  type StorageStatusResponse,
} from '../services/api/wismuApi.ts';
import type { Language, RouteId } from '../types/navigation.ts';

type LibraryTab = 'frameworks' | 'resources' | 'files' | 'templates' | 'bookmarks';

interface SavedLibraryResource extends ResourceRecord {
  projectTitle: string;
}

const BOOKMARKS_STORAGE_KEY = 'wismu.library.bookmarks.v1';

const STATUS_BADGE: Record<ResourceRecord['status'], 'neutral' | 'warning' | 'success' | 'info'> = {
  draft: 'neutral',
  'in-review': 'warning',
  approved: 'success',
  archived: 'info',
};

function readInitialBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function formatResourceType(raw: string): string {
  return raw
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

function formatShortDate(iso: string, language: Language): string {
  try {
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : language === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

const ACCEPTED_UPLOAD_EXTENSIONS =
  '.pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,.json,.png,.jpg,.jpeg,.webp';
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fileExtensionLabel(filename: string, mimeType: string): string {
  const parts = filename.split('.');
  if (parts.length > 1) {
    const ext = parts[parts.length - 1].trim().toUpperCase();
    if (ext && ext.length <= 6) return ext;
  }
  const sub = mimeType.split('/')[1] ?? 'FILE';
  return sub.slice(0, 6).toUpperCase();
}

interface KnowledgeLibraryPageProps {
  onNavigate: (route: RouteId) => void;
}

export function KnowledgeLibraryPage({ onNavigate }: KnowledgeLibraryPageProps) {
  const { language, t, dir } = usePreferences();

  const [activeTab, setActiveTab] = useState<LibraryTab>('frameworks');
  const [searchQuery, setSearchQuery] = useState('');
  const [frameworkCategory, setFrameworkCategory] = useState<'all' | KnowledgeCategory>('all');
  const [templateCategory, setTemplateCategory] = useState<'all' | TemplateCategory>('all');
  const [bookmarks, setBookmarks] = useState<string[]>(() => readInitialBookmarks());

  // Live PostgreSQL saved resources across all user projects
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [savedResources, setSavedResources] = useState<SavedLibraryResource[]>([]);
  const [loadingResources, setLoadingResources] = useState(false);
  const [resourcesLoaded, setResourcesLoaded] = useState(false);
  const [resourceError, setResourceError] = useState('');
  const [resourceProjectFilter, setResourceProjectFilter] = useState<string>('all');
  const [resourceLangFilter, setResourceLangFilter] = useState<'all' | Language>('all');
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [exportError, setExportError] = useState('');

  // Uploaded files backed by GCS / local fallback storage
  const [storageStatus, setStorageStatus] = useState<StorageStatusResponse | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<FileRecord[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [filesLoaded, setFilesLoaded] = useState(false);
  const [filesError, setFilesError] = useState('');
  const [fileProjectFilter, setFileProjectFilter] = useState<string>('all');
  const [uploadProjectId, setUploadProjectId] = useState<string>('');
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [fileActionBusyId, setFileActionBusyId] = useState<number | null>(null);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Detail / preview modals & copy feedback
  const [selectedEntry, setSelectedEntry] = useState<KnowledgeEntry | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<KnowledgeTemplate | null>(null);
  const [selectedResource, setSelectedResource] = useState<SavedLibraryResource | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [bookmarks]);

  const loadSavedResources = useCallback(async () => {
    setLoadingResources(true);
    setResourceError('');
    try {
      const projRes = await projectsApi.list({ limit: 100 });
      setProjects(projRes.projects);
      const resourceBatches = await Promise.all(
        projRes.projects.map(async (proj) => {
          try {
            const r = await resourcesApi.list(proj.id);
            return r.resources.map((item) => ({ ...item, projectTitle: proj.title }));
          } catch {
            return [];
          }
        }),
      );
      const merged = resourceBatches
        .flat()
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      setSavedResources(merged);
      setResourcesLoaded(true);
    } catch (err) {
      setResourceError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to load saved learning resources from PostgreSQL.',
              fr: 'Impossible de charger les ressources enregistrées.',
              ar: 'تعذّر تحميل الموارد المحفوظة من قاعدة البيانات.',
            }),
      );
    } finally {
      setLoadingResources(false);
    }
  }, [language]);

  const loadUploadedFiles = useCallback(async () => {
    setLoadingFiles(true);
    setFilesError('');
    try {
      const [statusRes, listRes] = await Promise.all([
        filesApi.status(),
        filesApi.list({ limit: 100 }),
      ]);
      setStorageStatus(statusRes.storage);
      setUploadedFiles(listRes.files);
      setFilesLoaded(true);
    } catch (err) {
      setFilesError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to load uploaded files.',
              fr: 'Impossible de charger les fichiers importés.',
              ar: 'تعذّر تحميل الملفات المرفوعة.',
            }),
      );
    } finally {
      setLoadingFiles(false);
    }
  }, [language]);

  useEffect(() => {
    if (!resourcesLoaded && !loadingResources) {
      void loadSavedResources();
    }
  }, [resourcesLoaded, loadingResources, loadSavedResources]);

  useEffect(() => {
    if (!filesLoaded && !loadingFiles) {
      void loadUploadedFiles();
    }
  }, [filesLoaded, loadingFiles, loadUploadedFiles]);

  const handleUploadFile = async () => {
    if (!selectedUploadFile) return;
    const maxBytes = storageStatus?.maxFileSizeBytes ?? MAX_UPLOAD_BYTES;
    if (selectedUploadFile.size === 0) {
      setFilesError(
        pickText(language, {
          en: 'The selected file is empty.',
          fr: 'Le fichier sélectionné est vide.',
          ar: 'الملف المحدد فارغ.',
        }),
      );
      return;
    }
    if (selectedUploadFile.size > maxBytes) {
      setFilesError(
        pickText(language, {
          en: `File exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB upload limit.`,
          fr: `Le fichier dépasse la limite de ${Math.round(maxBytes / (1024 * 1024))} Mo.`,
          ar: `يتجاوز الملف الحد الأقصى (${Math.round(maxBytes / (1024 * 1024))} ميجابايت).`,
        }),
      );
      return;
    }

    setUploadingFile(true);
    setFilesError('');
    setUploadSuccessMsg('');
    try {
      const parsedProjectId = uploadProjectId ? Number(uploadProjectId) : null;
      const res = await filesApi.upload(selectedUploadFile, {
        projectId: Number.isFinite(parsedProjectId) ? parsedProjectId : null,
        visibility: parsedProjectId ? 'project' : 'private',
      });
      setUploadedFiles((prev) => [res.file, ...prev]);
      setSelectedUploadFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setUploadSuccessMsg(
        pickText(language, {
          en: `Uploaded "${res.file.originalName}" successfully.`,
          fr: `Fichier « ${res.file.originalName} » importé avec succès.`,
          ar: `تم رفع "${res.file.originalName}" بنجاح.`,
        }),
      );
    } catch (err) {
      setFilesError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'File upload failed. Please try again.',
              fr: 'Échec de l’import du fichier.',
              ar: 'فشل رفع الملف. يُرجى المحاولة مرة أخرى.',
            }),
      );
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownloadFile = async (file: FileRecord) => {
    setFileActionBusyId(file.id);
    setFilesError('');
    try {
      await filesApi.download(file.id, file.originalName);
    } catch (err) {
      setFilesError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to download this file.',
              fr: 'Impossible de télécharger ce fichier.',
              ar: 'تعذّر تنزيل هذا الملف.',
            }),
      );
    } finally {
      setFileActionBusyId(null);
    }
  };

  const handleDeleteFile = async (file: FileRecord) => {
    setFileActionBusyId(file.id);
    setFilesError('');
    setUploadSuccessMsg('');
    try {
      await filesApi.remove(file.id);
      setUploadedFiles((prev) => prev.filter((item) => item.id !== file.id));
    } catch (err) {
      setFilesError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to delete this file.',
              fr: 'Impossible de supprimer ce fichier.',
              ar: 'تعذّر حذف هذا الملف.',
            }),
      );
    } finally {
      setFileActionBusyId(null);
    }
  };

  const toggleBookmark = (key: string) => {
    setBookmarks((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Fallback: silent no-op if clipboard permission blocked in iframe
    }
  };

  const handleExportResource = async (
    resource: SavedLibraryResource,
    format: DocumentExportFormat | 'md' | 'txt' | 'json',
  ) => {
    const key = `${resource.id}:${format}`;
    setExportingKey(key);
    setExportError('');
    try {
      if (format === 'pdf' || format === 'docx') {
        await documentsApi.exportResource(resource.projectId, resource.id, format, {
          language: resource.language,
        });
      } else {
        await resourceStudioApi.exportFile(resource.projectId, resource.id, format);
      }
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Export failed. Please try again.',
              fr: 'Échec de l’export. Veuillez réessayer.',
              ar: 'تعذّر التصدير. يُرجى المحاولة مرة أخرى.',
            }),
      );
    } finally {
      setExportingKey(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    return KNOWLEDGE_ENTRIES.filter((entry) => {
      if (frameworkCategory !== 'all' && entry.category !== frameworkCategory) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        entry.title.en,
        entry.title.fr,
        entry.title.ar,
        entry.summary.en,
        entry.summary.fr,
        entry.summary.ar,
        entry.authors,
        entry.citation,
        ...entry.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [frameworkCategory, normalizedQuery]);

  const filteredTemplates = useMemo(() => {
    return KNOWLEDGE_TEMPLATES.filter((tpl) => {
      if (templateCategory !== 'all' && tpl.category !== templateCategory) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        tpl.title.en,
        tpl.title.fr,
        tpl.title.ar,
        tpl.description.en,
        tpl.description.fr,
        tpl.description.ar,
        tpl.content[language],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [templateCategory, normalizedQuery, language]);

  const filteredResources = useMemo(() => {
    return savedResources.filter((res) => {
      if (resourceProjectFilter !== 'all' && String(res.projectId) !== resourceProjectFilter) {
        return false;
      }
      if (resourceLangFilter !== 'all' && res.language !== resourceLangFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        res.title,
        res.projectTitle,
        res.resourceType,
        res.targetAudience,
        res.content.slice(0, 1200),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [savedResources, resourceProjectFilter, resourceLangFilter, normalizedQuery]);

  const projectTitleMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const proj of projects) {
      map.set(proj.id, proj.title);
    }
    return map;
  }, [projects]);

  const filteredFiles = useMemo(() => {
    return uploadedFiles.filter((file) => {
      if (fileProjectFilter === 'unlinked' && file.projectId !== null) {
        return false;
      }
      if (
        fileProjectFilter !== 'all' &&
        fileProjectFilter !== 'unlinked' &&
        String(file.projectId ?? '') !== fileProjectFilter
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      const projTitle = file.projectId !== null ? (projectTitleMap.get(file.projectId) ?? '') : '';
      const haystack = [file.originalName, file.mimeType, file.storageProvider, projTitle]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [uploadedFiles, fileProjectFilter, normalizedQuery, projectTitleMap]);

  const bookmarkedEntries = useMemo(
    () => KNOWLEDGE_ENTRIES.filter((entry) => bookmarks.includes(`entry:${entry.id}`)),
    [bookmarks],
  );

  const bookmarkedTemplates = useMemo(
    () => KNOWLEDGE_TEMPLATES.filter((tpl) => bookmarks.includes(`tpl:${tpl.id}`)),
    [bookmarks],
  );

  const statusLabel = (status: ResourceRecord['status']) => {
    if (status === 'approved') return pickText(language, { en: 'Approved', fr: 'Approuvé', ar: 'معتمد' });
    if (status === 'in-review') return pickText(language, { en: 'In review', fr: 'En révision', ar: 'قيد المراجعة' });
    if (status === 'archived') return pickText(language, { en: 'Archived', fr: 'Archivé', ar: 'مؤرشف' });
    return pickText(language, { en: 'Draft', fr: 'Brouillon', ar: 'مسودة' });
  };

  const totalBookmarks = bookmarkedEntries.length + bookmarkedTemplates.length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-semibold uppercase tracking-[0.06em] text-[var(--brand-secondary)]">
            {t.sidebar.groups.system}
          </span>
          <span aria-hidden="true">·</span>
          <span dir="ltr" className="bidi-ltr font-mono">
            {ROUTE_PATHS.library}
          </span>
          <span aria-hidden="true">·</span>
          <Badge variant="teal">
            {KNOWLEDGE_ENTRIES.length +
              KNOWLEDGE_TEMPLATES.length +
              savedResources.length +
              uploadedFiles.length}{' '}
            {pickText(language, { en: 'items', fr: 'éléments', ar: 'عنصر' })}
          </Badge>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-secondary)] shadow-[var(--shadow-xs)]">
              <Library className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {t.nav.library}
              </h1>
              <p className="mt-1.5 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {pickText(language, {
                  en: 'Searchable reference catalog of pedagogical frameworks, reusable design templates, and all saved learning resources across your WISMU projects.',
                  fr: 'Catalogue de référence des cadres pédagogiques, modèles réutilisables et ressources enregistrées dans tous vos projets WISMU.',
                  ar: 'فهرس مرجعي قابل للبحث للأطر التربوية والقوالب الجاهزة وجميع الموارد التعليمية المحفوظة عبر مشاريعك في WISMU.',
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigate('resources')}
              startIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
            >
              {t.nav.resources}
            </Button>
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
        </div>
      </header>

      {/* Navigation Tabs + Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <Tabs
            ariaLabel={t.nav.library}
            activeId={activeTab}
            onChange={setActiveTab}
            variant="segmented"
            items={[
              {
                id: 'frameworks',
                label: `${pickText(language, {
                  en: 'Frameworks',
                  fr: 'Cadres',
                  ar: 'الأطر التربوية',
                })} (${KNOWLEDGE_ENTRIES.length})`,
              },
              {
                id: 'resources',
                label: `${pickText(language, {
                  en: 'My Resources',
                  fr: 'Mes ressources',
                  ar: 'مواردي المحفوظة',
                })} (${savedResources.length})`,
              },
              {
                id: 'files',
                label: `${pickText(language, {
                  en: 'Uploaded Files',
                  fr: 'Fichiers importés',
                  ar: 'الملفات المرفوعة',
                })} (${uploadedFiles.length})`,
              },
              {
                id: 'templates',
                label: `${pickText(language, {
                  en: 'Templates',
                  fr: 'Modèles',
                  ar: 'القوالب',
                })} (${KNOWLEDGE_TEMPLATES.length})`,
              },
              {
                id: 'bookmarks',
                label: `${pickText(language, {
                  en: 'Bookmarks',
                  fr: 'Favoris',
                  ar: 'المفضلة',
                })} (${totalBookmarks})`,
              },
            ]}
          />

          <div className="w-full md:w-72 relative">
            <Input
              aria-label={pickText(language, {
                en: 'Search library',
                fr: 'Rechercher dans la bibliothèque',
                ar: 'ابحث في المكتبة',
              })}
              placeholder={pickText(language, {
                en: 'Search titles, authors, tags…',
                fr: 'Rechercher titres, auteurs, mots-clés…',
                ar: 'ابحث بالعنوان أو المؤلف أو الوسم…',
              })}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        </div>

        {/* Category / Filter Row */}
        {activeTab === 'frameworks' && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', pickText(language, { en: 'All categories', fr: 'Toutes catégories', ar: 'جميع التصنيفات' })],
                ['framework', pickText(language, KNOWLEDGE_CATEGORY_LABELS.framework)],
                ['taxonomy', pickText(language, KNOWLEDGE_CATEGORY_LABELS.taxonomy)],
                ['standard', pickText(language, KNOWLEDGE_CATEGORY_LABELS.standard)],
                ['evaluation', pickText(language, KNOWLEDGE_CATEGORY_LABELS.evaluation)],
              ] as const
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFrameworkCategory(cat)}
                className={`rounded-[var(--radius-md)] border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  frameworkCategory === cat
                    ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] text-[var(--wismu-navy-900)] dark:bg-[var(--wismu-teal-900)]/45 dark:text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', pickText(language, { en: 'All templates', fr: 'Tous les modèles', ar: 'جميع القوالب' })],
                ['objectives', pickText(language, TEMPLATE_CATEGORY_LABELS.objectives)],
                ['planning', pickText(language, TEMPLATE_CATEGORY_LABELS.planning)],
                ['assessment', pickText(language, TEMPLATE_CATEGORY_LABELS.assessment)],
                ['quality', pickText(language, TEMPLATE_CATEGORY_LABELS.quality)],
                ['reflection', pickText(language, TEMPLATE_CATEGORY_LABELS.reflection)],
              ] as const
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTemplateCategory(cat)}
                className={`rounded-[var(--radius-md)] border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  templateCategory === cat
                    ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] text-[var(--wismu-navy-900)] dark:bg-[var(--wismu-teal-900)]/45 dark:text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex flex-wrap items-end gap-3 flex-1">
              <div className="w-full sm:w-64">
                <Select
                  label={pickText(language, {
                    en: 'Filter by project',
                    fr: 'Filtrer par projet',
                    ar: 'تصفية حسب المشروع',
                  })}
                  value={resourceProjectFilter}
                  onChange={(e) => setResourceProjectFilter(e.target.value)}
                  options={[
                    {
                      value: 'all',
                      label: pickText(language, {
                        en: 'All projects',
                        fr: 'Tous les projets',
                        ar: 'جميع المشاريع',
                      }),
                    },
                    ...projects.map((p) => ({ value: String(p.id), label: p.title })),
                  ]}
                />
              </div>
              <div className="w-full sm:w-44">
                <Select
                  label={pickText(language, {
                    en: 'Language',
                    fr: 'Langue',
                    ar: 'اللغة',
                  })}
                  value={resourceLangFilter}
                  onChange={(e) => setResourceLangFilter(e.target.value as 'all' | Language)}
                  options={[
                    {
                      value: 'all',
                      label: pickText(language, { en: 'All languages', fr: 'Toutes', ar: 'الكل' }),
                    },
                    { value: 'en', label: 'English' },
                    { value: 'fr', label: 'Français' },
                    { value: 'ar', label: 'العربية' },
                  ]}
                />
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void loadSavedResources()}
              disabled={loadingResources}
              startIcon={
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingResources ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              }
            >
              {pickText(language, { en: 'Refresh', fr: 'Actualiser', ar: 'تحديث' })}
            </Button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'frameworks' && (
        <>
          {filteredEntries.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={pickText(language, {
                en: 'No matching frameworks found',
                fr: 'Aucun cadre correspondant',
                ar: 'لم يتم العثور على أطر مطابقة',
              })}
              description={pickText(language, {
                en: 'Try adjusting your search keywords or selecting another category.',
                fr: 'Modifiez vos mots-clés ou choisissez une autre catégorie.',
                ar: 'جرّب تعديل كلمات البحث أو اختيار تصنيف آخر.',
              })}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredEntries.map((entry) => {
                const isSaved = bookmarks.includes(`entry:${entry.id}`);
                return (
                  <Card key={entry.id} className="flex flex-col h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={KNOWLEDGE_CATEGORY_BADGE[entry.category]}>
                            {pickText(language, KNOWLEDGE_CATEGORY_LABELS[entry.category])}
                          </Badge>
                          <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                            {entry.year}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(`entry:${entry.id}`)}
                          aria-label={pickText(language, {
                            en: isSaved ? 'Remove bookmark' : 'Bookmark reference',
                            fr: isSaved ? 'Retirer des favoris' : 'Ajouter aux favoris',
                            ar: isSaved ? 'إزالة من المفضلة' : 'حفظ في المفضلة',
                          })}
                          className={`p-1.5 rounded-[var(--radius-sm)] transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-[var(--brand-accent)] bg-[var(--status-warning-bg)]/50'
                              : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      <CardTitle className="mt-2 text-base leading-snug">
                        {entry.title[language]}
                      </CardTitle>
                      <CardDescription className="text-xs">{entry.authors}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 space-y-3">
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {entry.summary[language]}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {entry.relatedStudios.map((studioRoute) => (
                          <button
                            key={studioRoute}
                            type="button"
                            onClick={() => onNavigate(studioRoute)}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 text-[var(--brand-secondary)] hover:border-[var(--brand-secondary)] transition-colors cursor-pointer"
                          >
                            {t.nav[studioRoute as keyof typeof t.nav] ?? studioRoute}
                          </button>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void copyText(`cite:${entry.id}`, entry.citation)}
                        startIcon={
                          copiedId === `cite:${entry.id}` ? (
                            <Check className="h-3.5 w-3.5 text-[var(--status-success-fg)]" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                      >
                        {copiedId === `cite:${entry.id}`
                          ? pickText(language, { en: 'Copied', fr: 'Copié', ar: 'تم النسخ' })
                          : pickText(language, { en: 'Cite', fr: 'Citer', ar: 'نسخ المرجع' })}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedEntry(entry)}
                        endIcon={
                          <ArrowRight
                            className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                            aria-hidden="true"
                          />
                        }
                      >
                        {pickText(language, { en: 'Read guide', fr: 'Consulter', ar: 'عرض الدليل' })}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'resources' && (
        <div className="space-y-4">
          {resourceError && (
            <Alert
              variant="error"
              title={pickText(language, {
                en: 'Unable to load resources',
                fr: 'Chargement impossible',
                ar: 'تعذّر تحميل الموارد',
              })}
              onDismiss={() => setResourceError('')}
            >
              {resourceError}
            </Alert>
          )}
          {exportError && (
            <Alert
              variant="error"
              title={pickText(language, {
                en: 'Export failed',
                fr: 'Échec de l’export',
                ar: 'تعذّر التصدير',
              })}
              onDismiss={() => setExportError('')}
            >
              {exportError}
            </Alert>
          )}

          {loadingResources ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : filteredResources.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={
                savedResources.length === 0
                  ? pickText(language, {
                      en: 'No saved learning resources yet',
                      fr: 'Aucune ressource enregistrée',
                      ar: 'لا توجد موارد محفوظة بعد',
                    })
                  : pickText(language, {
                      en: 'No resources match your filters',
                      fr: 'Aucune ressource ne correspond aux filtres',
                      ar: 'لا توجد موارد مطابقة للتصفية',
                    })
              }
              description={pickText(language, {
                en: 'Resources you generate and accept in the Resource Studio appear automatically here across all of your projects.',
                fr: 'Les ressources acceptées dans le studio Ressources apparaissent automatiquement ici pour tous vos projets.',
                ar: 'تظهر هنا تلقائياً جميع الموارد التعليمية التي تعتمدها وتحفظها عبر استوديو الموارد.',
              })}
              action={
                <Button variant="primary" size="sm" onClick={() => onNavigate('resources')}>
                  {pickText(language, {
                    en: 'Open Resource Studio',
                    fr: 'Ouvrir le studio Ressources',
                    ar: 'فتح استوديو الموارد',
                  })}
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredResources.map((res) => (
                <Card key={`${res.projectId}-${res.id}`} className="flex flex-col h-full">
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={STATUS_BADGE[res.status]}>{statusLabel(res.status)}</Badge>
                      <Badge variant="neutral" className="uppercase font-mono text-[10px]">
                        {res.language}
                      </Badge>
                      <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                        v{res.version}
                      </span>
                    </div>
                    <CardTitle className="mt-2 text-base leading-snug">
                      <span dir="auto" className="bidi-isolate">
                        {res.title}
                      </span>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {res.projectTitle} · {formatResourceType(res.resourceType)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-2">
                    {res.content && (
                      <p
                        dir="auto"
                        className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed"
                      >
                        {res.content}
                      </p>
                    )}
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {pickText(language, { en: 'Updated', fr: 'Mis à jour', ar: 'آخر تحديث' })}:{' '}
                      {formatShortDate(res.updatedAt, language)}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {(['pdf', 'docx'] as const).map((fmt) => {
                        const busy = exportingKey === `${res.id}:${fmt}`;
                        return (
                          <Button
                            key={fmt}
                            variant="outline"
                            size="sm"
                            disabled={exportingKey !== null}
                            onClick={() => void handleExportResource(res, fmt)}
                            startIcon={
                              busy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              )
                            }
                          >
                            {fmt.toUpperCase()}
                          </Button>
                        );
                      })}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedResource(res)}
                    >
                      {pickText(language, { en: 'Preview', fr: 'Aperçu', ar: 'معاينة' })}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'files' && (
        <div className="space-y-4">
          {/* Storage Provider Status & Upload Form */}
          <Card>
            <CardContent className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {storageStatus?.mode === 'gcs' && storageStatus.ready ? (
                    <Badge variant="success">
                      <Cloud className="h-3.5 w-3.5 me-1.5 inline" aria-hidden="true" />
                      {pickText(language, {
                        en: 'Google Cloud Storage ready',
                        fr: 'Google Cloud Storage prêt',
                        ar: 'تخزين Google Cloud Storage جاهز',
                      })}
                    </Badge>
                  ) : storageStatus?.mode === 'gcs' ? (
                    <Badge variant="error">
                      <Cloud className="h-3.5 w-3.5 me-1.5 inline" aria-hidden="true" />
                      {pickText(language, {
                        en: 'Google Cloud Storage unavailable',
                        fr: 'Google Cloud Storage indisponible',
                        ar: 'تخزين Google Cloud Storage غير متاح',
                      })}
                    </Badge>
                  ) : (
                    <Badge variant="warning">
                      <HardDrive className="h-3.5 w-3.5 me-1.5 inline" aria-hidden="true" />
                      {pickText(language, {
                        en: 'Local development storage active',
                        fr: 'Stockage local de développement actif',
                        ar: 'التخزين المحلي للتطوير نشط',
                      })}
                    </Badge>
                  )}
                  <span className="text-xs text-[var(--text-muted)]">
                    {storageStatus?.mode === 'gcs' && storageStatus.ready
                      ? pickText(language, {
                          en: 'Uploaded files are stored privately in Google Cloud Storage via ADC (max 25 MB).',
                          fr: 'Les fichiers importés sont stockés de manière privée dans Google Cloud Storage via ADC (max 25 Mo).',
                          ar: 'تُحفظ الملفات المرفوعة بشكل خاص في Google Cloud Storage عبر ADC (الحد 25 ميجابايت).',
                        })
                      : storageStatus?.mode === 'gcs'
                        ? (storageStatus.message ||
                          pickText(language, {
                            en: 'GCS mode failed readiness checks and will not fall back to local storage.',
                            fr: 'Le mode GCS a échoué aux vérifications et ne bascule pas vers le stockage local.',
                            ar: 'فشل التحقق من جاهزية وضع GCS ولن يتم الرجوع تلقائياً إلى التخزين المحلي.',
                          }))
                        : pickText(language, {
                            en: 'Development mode (STORAGE_PROVIDER=local). Set STORAGE_PROVIDER=gcs and GCS_BUCKET_NAME on production Cloud Run (max 25 MB).',
                            fr: 'Mode développement (STORAGE_PROVIDER=local). Définissez STORAGE_PROVIDER=gcs et GCS_BUCKET_NAME en production (max 25 Mo).',
                            ar: 'وضع التطوير (STORAGE_PROVIDER=local). اضبط STORAGE_PROVIDER=gcs و GCS_BUCKET_NAME في بيئة الإنتاج (الحد 25 ميجابايت).',
                          })}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void loadUploadedFiles()}
                  disabled={loadingFiles}
                  startIcon={
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  }
                >
                  {pickText(language, { en: 'Refresh', fr: 'Actualiser', ar: 'تحديث' })}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_220px_auto] gap-3 items-end">
                <div className="space-y-1.5">
                  <label
                    htmlFor="wismu-file-upload-input"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {pickText(language, {
                      en: 'Select file (PDF, DOCX, PPTX, XLSX, TXT, MD, CSV, JSON, PNG, JPG, WEBP)',
                      fr: 'Choisir un fichier (PDF, DOCX, PPTX, XLSX, TXT, MD, CSV, JSON, PNG, JPG, WEBP)',
                      ar: 'اختر ملفاً (PDF, DOCX, PPTX, XLSX, TXT, MD, CSV, JSON, PNG, JPG, WEBP)',
                    })}
                  </label>
                  <input
                    ref={fileInputRef}
                    id="wismu-file-upload-input"
                    type="file"
                    accept={ACCEPTED_UPLOAD_EXTENSIONS}
                    onChange={(e) => {
                      const picked = e.target.files?.[0] ?? null;
                      setSelectedUploadFile(picked);
                      setUploadSuccessMsg('');
                      setFilesError('');
                    }}
                    className="block w-full text-xs text-[var(--text-secondary)] file:me-3 file:rounded-[var(--radius-md)] file:border file:border-[var(--border-subtle)] file:bg-[var(--bg-surface-subtle)] file:px-3 file:py-2 file:text-xs file:font-medium file:text-[var(--text-primary)] hover:file:border-[var(--border-strong)] file:cursor-pointer cursor-pointer"
                  />
                </div>

                <div>
                  <Select
                    label={pickText(language, {
                      en: 'Link to project (optional)',
                      fr: 'Lier à un projet (optionnel)',
                      ar: 'ربط بمشروع (اختياري)',
                    })}
                    value={uploadProjectId}
                    onChange={(e) => setUploadProjectId(e.target.value)}
                    options={[
                      {
                        value: '',
                        label: pickText(language, {
                          en: 'Personal / unlinked',
                          fr: 'Personnel / non lié',
                          ar: 'شخصي / غير مرتبط',
                        }),
                      },
                      ...projects.map((p) => ({ value: String(p.id), label: p.title })),
                    ]}
                  />
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={!selectedUploadFile || uploadingFile}
                  onClick={() => void handleUploadFile()}
                  startIcon={
                    uploadingFile ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="h-4 w-4" aria-hidden="true" />
                    )
                  }
                >
                  {uploadingFile
                    ? pickText(language, { en: 'Uploading…', fr: 'Envoi…', ar: 'جاري الرفع…' })
                    : pickText(language, { en: 'Upload file', fr: 'Importer', ar: 'رفع الملف' })}
                </Button>
              </div>
            </CardContent>
          </Card>

          {filesError && (
            <Alert
              variant="error"
              title={pickText(language, {
                en: 'File operation failed',
                fr: 'Erreur sur le fichier',
                ar: 'تعذّر تنفيذ العملية على الملف',
              })}
              onDismiss={() => setFilesError('')}
            >
              {filesError}
            </Alert>
          )}

          {uploadSuccessMsg && (
            <Alert
              variant="success"
              title={pickText(language, {
                en: 'Upload complete',
                fr: 'Import terminé',
                ar: 'اكتمل الرفع',
              })}
              onDismiss={() => setUploadSuccessMsg('')}
            >
              {uploadSuccessMsg}
            </Alert>
          )}

          {/* Filter Row */}
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="w-full sm:w-64">
              <Select
                label={pickText(language, {
                  en: 'Filter by project',
                  fr: 'Filtrer par projet',
                  ar: 'تصفية حسب المشروع',
                })}
                value={fileProjectFilter}
                onChange={(e) => setFileProjectFilter(e.target.value)}
                options={[
                  {
                    value: 'all',
                    label: pickText(language, {
                      en: 'All files',
                      fr: 'Tous les fichiers',
                      ar: 'جميع الملفات',
                    }),
                  },
                  {
                    value: 'unlinked',
                    label: pickText(language, {
                      en: 'Unlinked / personal',
                      fr: 'Non liés / personnels',
                      ar: 'غير مرتبطة / شخصية',
                    }),
                  },
                  ...projects.map((p) => ({ value: String(p.id), label: p.title })),
                ]}
              />
            </div>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {filteredFiles.length}{' '}
              {pickText(language, { en: 'file(s)', fr: 'fichier(s)', ar: 'ملف' })}
            </span>
          </div>

          {loadingFiles ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : filteredFiles.length === 0 ? (
            <EmptyState
              icon={<Upload className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={
                uploadedFiles.length === 0
                  ? pickText(language, {
                      en: 'No uploaded files yet',
                      fr: 'Aucun fichier importé',
                      ar: 'لا توجد ملفات مرفوعة بعد',
                    })
                  : pickText(language, {
                      en: 'No files match your filters',
                      fr: 'Aucun fichier ne correspond aux filtres',
                      ar: 'لا توجد ملفات مطابقة للتصفية',
                    })
              }
              description={pickText(language, {
                en: 'Upload reference documents, slide decks, worksheets, or images to keep them accessible across your projects.',
                fr: 'Importez des documents de référence, supports ou images pour les retrouver dans tous vos projets.',
                ar: 'ارفع المستندات المرجعية والعروض وأوراق العمل أو الصور لتبقى متاحة عبر مشاريعك.',
              })}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredFiles.map((file) => {
                const isBusy = fileActionBusyId === file.id;
                const linkedTitle =
                  file.projectId !== null ? projectTitleMap.get(file.projectId) : undefined;
                const providerBadgeVariant =
                  file.storageProvider === 'gcs'
                    ? 'success'
                    : file.storageProvider === 'local-storage'
                      ? 'warning'
                      : 'neutral';
                return (
                  <Card key={file.id} className="flex flex-col h-full">
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="neutral" className="font-mono text-[10px]">
                          {fileExtensionLabel(file.originalName, file.mimeType)}
                        </Badge>
                        <Badge variant={providerBadgeVariant} className="font-mono text-[10px]">
                          {file.storageProvider}
                        </Badge>
                        <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                          {formatFileSize(file.sizeBytes)}
                        </span>
                      </div>
                      <CardTitle className="mt-2 text-base leading-snug break-words">
                        <span dir="auto" className="bidi-isolate">
                          {file.originalName}
                        </span>
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {linkedTitle ??
                          pickText(language, {
                            en: 'Personal library file',
                            fr: 'Fichier personnel',
                            ar: 'ملف في المكتبة الشخصية',
                          })}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {pickText(language, { en: 'Uploaded', fr: 'Importé le', ar: 'تاريخ الرفع' })}:{' '}
                        {formatShortDate(file.createdAt, language)}
                      </p>
                    </CardContent>
                    <CardFooter className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => void handleDownloadFile(file)}
                        startIcon={
                          isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                      >
                        {pickText(language, { en: 'Download', fr: 'Télécharger', ar: 'تنزيل' })}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => void handleDeleteFile(file)}
                        aria-label={pickText(language, {
                          en: 'Delete file',
                          fr: 'Supprimer le fichier',
                          ar: 'حذف الملف',
                        })}
                        startIcon={<Trash2 className="h-3.5 w-3.5 text-[var(--status-error-fg)]" aria-hidden="true" />}
                      >
                        {pickText(language, { en: 'Delete', fr: 'Supprimer', ar: 'حذف' })}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'templates' && (
        <>
          {filteredTemplates.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={pickText(language, {
                en: 'No matching templates found',
                fr: 'Aucun modèle correspondant',
                ar: 'لم يتم العثور على قوالب مطابقة',
              })}
              description={pickText(language, {
                en: 'Try another search keyword or view all template categories.',
                fr: 'Essayez un autre mot-clé ou affichez toutes les catégories.',
                ar: 'جرّب كلمة بحث أخرى أو استعرض جميع التصنيفات.',
              })}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredTemplates.map((tpl) => {
                const isSaved = bookmarks.includes(`tpl:${tpl.id}`);
                const isCopied = copiedId === `tpl:${tpl.id}`;
                return (
                  <Card key={tpl.id} className="flex flex-col h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <Badge variant="teal">
                          {pickText(language, TEMPLATE_CATEGORY_LABELS[tpl.category])}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(`tpl:${tpl.id}`)}
                          aria-label={pickText(language, {
                            en: isSaved ? 'Remove bookmark' : 'Bookmark template',
                            fr: isSaved ? 'Retirer des favoris' : 'Ajouter aux favoris',
                            ar: isSaved ? 'إزالة من المفضلة' : 'حفظ في المفضلة',
                          })}
                          className={`p-1.5 rounded-[var(--radius-sm)] transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-[var(--brand-accent)] bg-[var(--status-warning-bg)]/50'
                              : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      <CardTitle className="mt-2 text-base">{tpl.title[language]}</CardTitle>
                      <CardDescription>{tpl.description[language]}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <pre
                        dir="auto"
                        className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3 text-xs font-mono text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed max-h-44 overflow-y-auto"
                      >
                        {tpl.content[language]}
                      </pre>
                    </CardContent>
                    <CardFooter className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onNavigate(tpl.relatedStudio)}
                      >
                        {pickText(language, {
                          en: `Open ${t.nav[tpl.relatedStudio as keyof typeof t.nav] ?? ''}`,
                          fr: `Ouvrir ${t.nav[tpl.relatedStudio as keyof typeof t.nav] ?? ''}`,
                          ar: `فتح ${t.nav[tpl.relatedStudio as keyof typeof t.nav] ?? ''}`,
                        })}
                      </Button>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedTemplate(tpl)}
                        >
                          {pickText(language, { en: 'Expand', fr: 'Agrandir', ar: 'عرض كامل' })}
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => void copyText(`tpl:${tpl.id}`, tpl.content[language])}
                          startIcon={
                            isCopied ? (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )
                          }
                        >
                          {isCopied
                            ? pickText(language, { en: 'Copied', fr: 'Copié', ar: 'تم النسخ' })
                            : pickText(language, { en: 'Copy', fr: 'Copier', ar: 'نسخ' })}
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'bookmarks' && (
        <div className="space-y-6">
          {totalBookmarks === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={pickText(language, {
                en: 'No bookmarked references yet',
                fr: 'Aucun favori enregistré',
                ar: 'لا توجد عناصر مفضّلة بعد',
              })}
              description={pickText(language, {
                en: 'Click the bookmark icon on any framework or template to keep it pinned here for quick access.',
                fr: 'Cliquez sur l’icône de favori d’un cadre ou d’un modèle pour le retrouver ici rapidement.',
                ar: 'اضغط على أيقونة الحفظ في أي إطار أو قالب لإبقائه هنا للوصول السريع.',
              })}
              action={
                <Button variant="secondary" size="sm" onClick={() => setActiveTab('frameworks')}>
                  {pickText(language, {
                    en: 'Browse Frameworks',
                    fr: 'Parcourir les cadres',
                    ar: 'استعراض الأطر',
                  })}
                </Button>
              }
            />
          ) : (
            <>
              {bookmarkedEntries.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {pickText(language, {
                      en: 'Saved Frameworks',
                      fr: 'Cadres sauvegardés',
                      ar: 'الأطر المحفوظة',
                    })}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {bookmarkedEntries.map((entry) => (
                      <Card key={entry.id}>
                        <CardContent className="p-4 flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {entry.title[language]}
                            </h3>
                            <p className="text-xs text-[var(--text-muted)]">{entry.authors}</p>
                            <button
                              type="button"
                              onClick={() => setSelectedEntry(entry)}
                              className="text-xs font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
                            >
                              {pickText(language, { en: 'Read guide', fr: 'Consulter', ar: 'عرض الدليل' })}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(`entry:${entry.id}`)}
                            aria-label={pickText(language, {
                              en: 'Remove bookmark',
                              fr: 'Retirer des favoris',
                              ar: 'إزالة من المفضلة',
                            })}
                            className="p-1.5 text-[var(--brand-accent)] hover:bg-[var(--bg-surface-subtle)] rounded-[var(--radius-sm)] cursor-pointer"
                          >
                            <Bookmark className="h-4 w-4 fill-current" aria-hidden="true" />
                          </button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {bookmarkedTemplates.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    {pickText(language, {
                      en: 'Saved Templates',
                      fr: 'Modèles sauvegardés',
                      ar: 'القوالب المحفوظة',
                    })}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {bookmarkedTemplates.map((tpl) => (
                      <Card key={tpl.id}>
                        <CardContent className="p-4 flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {tpl.title[language]}
                            </h3>
                            <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                              {tpl.description[language]}
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelectedTemplate(tpl)}
                              className="text-xs font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
                            >
                              {pickText(language, { en: 'Open template', fr: 'Ouvrir', ar: 'عرض القالب' })}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(`tpl:${tpl.id}`)}
                            aria-label={pickText(language, {
                              en: 'Remove bookmark',
                              fr: 'Retirer des favoris',
                              ar: 'إزالة من المفضلة',
                            })}
                            className="p-1.5 text-[var(--brand-accent)] hover:bg-[var(--bg-surface-subtle)] rounded-[var(--radius-sm)] cursor-pointer"
                          >
                            <Bookmark className="h-4 w-4 fill-current" aria-hidden="true" />
                          </button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* Framework Detail Modal */}
      <Modal
        isOpen={selectedEntry !== null}
        onClose={() => setSelectedEntry(null)}
        title={selectedEntry ? selectedEntry.title[language] : ''}
        description={
          selectedEntry ? `${selectedEntry.authors} · ${selectedEntry.year}` : undefined
        }
        size="lg"
        footer={
          selectedEntry && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleBookmark(`entry:${selectedEntry.id}`)}
                startIcon={
                  <Bookmark
                    className={`h-3.5 w-3.5 ${
                      bookmarks.includes(`entry:${selectedEntry.id}`) ? 'fill-current text-[var(--brand-accent)]' : ''
                    }`}
                    aria-hidden="true"
                  />
                }
              >
                {bookmarks.includes(`entry:${selectedEntry.id}`)
                  ? pickText(language, { en: 'Bookmarked', fr: 'En favori', ar: 'محفوظ بالمفضلة' })
                  : pickText(language, { en: 'Bookmark', fr: 'Ajouter aux favoris', ar: 'حفظ بالمفضلة' })}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => void copyText(`modal-cite:${selectedEntry.id}`, selectedEntry.citation)}
                startIcon={
                  copiedId === `modal-cite:${selectedEntry.id}` ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
              >
                {copiedId === `modal-cite:${selectedEntry.id}`
                  ? pickText(language, { en: 'Citation copied', fr: 'Citation copiée', ar: 'تم نسخ المرجع' })
                  : pickText(language, { en: 'Copy APA citation', fr: 'Copier la citation', ar: 'نسخ التوثيق' })}
              </Button>
            </>
          )
        }
      >
        {selectedEntry && (
          <div className="max-h-[65vh] overflow-y-auto pe-1 space-y-5">
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {selectedEntry.summary[language]}
            </p>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                {pickText(language, {
                  en: 'Core Principles',
                  fr: 'Principes fondamentaux',
                  ar: 'المبادئ الأساسية',
                })}
              </h3>
              <ol className="list-decimal ps-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                {selectedEntry.corePrinciples[language].map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ol>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3.5 space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--brand-secondary)]">
                {pickText(language, {
                  en: 'When to use',
                  fr: 'Quand l’utiliser',
                  ar: 'متى يُستخدم',
                })}
              </h3>
              <p className="text-sm text-[var(--text-primary)]">{selectedEntry.whenToUse[language]}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                {pickText(language, {
                  en: 'Applying inside WISMU',
                  fr: 'Application dans WISMU',
                  ar: 'التطبيق داخل WISMU',
                })}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {selectedEntry.wismuApplication[language]}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedEntry.relatedStudios.map((studioRoute) => (
                  <Button
                    key={studioRoute}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedEntry(null);
                      onNavigate(studioRoute);
                    }}
                  >
                    {t.nav[studioRoute as keyof typeof t.nav] ?? studioRoute}
                  </Button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)] mb-1">
                {pickText(language, {
                  en: 'Reference citation (APA)',
                  fr: 'Référence bibliographique (APA)',
                  ar: 'التوثيق المرجعي (APA)',
                })}
              </p>
              <p dir="ltr" className="text-xs font-mono text-[var(--text-secondary)] break-words">
                {selectedEntry.citation}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Template Detail Modal */}
      <Modal
        isOpen={selectedTemplate !== null}
        onClose={() => setSelectedTemplate(null)}
        title={selectedTemplate ? selectedTemplate.title[language] : ''}
        description={selectedTemplate ? selectedTemplate.description[language] : undefined}
        size="lg"
        footer={
          selectedTemplate && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const target = selectedTemplate.relatedStudio;
                  setSelectedTemplate(null);
                  onNavigate(target);
                }}
              >
                {t.nav[selectedTemplate.relatedStudio as keyof typeof t.nav] ??
                  selectedTemplate.relatedStudio}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  void copyText(
                    `modal-tpl:${selectedTemplate.id}`,
                    selectedTemplate.content[language],
                  )
                }
                startIcon={
                  copiedId === `modal-tpl:${selectedTemplate.id}` ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
              >
                {copiedId === `modal-tpl:${selectedTemplate.id}`
                  ? pickText(language, { en: 'Copied', fr: 'Copié', ar: 'تم النسخ' })
                  : pickText(language, { en: 'Copy template', fr: 'Copier le modèle', ar: 'نسخ القالب' })}
              </Button>
            </>
          )
        }
      >
        {selectedTemplate && (
          <div className="max-h-[65vh] overflow-y-auto pe-1">
            <pre
              dir="auto"
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 p-4 text-xs sm:text-sm font-mono text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed"
            >
              {selectedTemplate.content[language]}
            </pre>
          </div>
        )}
      </Modal>

      {/* Saved Resource Preview Modal */}
      <Modal
        isOpen={selectedResource !== null}
        onClose={() => setSelectedResource(null)}
        title={selectedResource ? selectedResource.title : ''}
        description={
          selectedResource
            ? `${selectedResource.projectTitle} · ${formatResourceType(selectedResource.resourceType)} · v${selectedResource.version}`
            : undefined
        }
        size="lg"
        footer={
          selectedResource && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {(['pdf', 'docx', 'md', 'txt', 'json'] as const).map((fmt) => {
                const busy = exportingKey === `${selectedResource.id}:${fmt}`;
                return (
                  <Button
                    key={fmt}
                    variant={fmt === 'pdf' ? 'primary' : 'outline'}
                    size="sm"
                    disabled={exportingKey !== null}
                    onClick={() => void handleExportResource(selectedResource, fmt)}
                    startIcon={
                      busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      )
                    }
                  >
                    {fmt.toUpperCase()}
                  </Button>
                );
              })}
            </div>
          )
        }
      >
        {selectedResource && (
          <div className="max-h-[65vh] overflow-y-auto pe-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant={STATUS_BADGE[selectedResource.status]}>
                {statusLabel(selectedResource.status)}
              </Badge>
              <Badge variant="neutral" className="uppercase font-mono">
                {selectedResource.language}
              </Badge>
              {selectedResource.targetAudience && (
                <span className="text-[var(--text-muted)]">{selectedResource.targetAudience}</span>
              )}
            </div>
            <pre
              dir="auto"
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-4 text-xs sm:text-sm font-sans text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed"
            >
              {selectedResource.content ||
                pickText(language, {
                  en: 'No body content recorded for this resource.',
                  fr: 'Aucun contenu enregistré pour cette ressource.',
                  ar: 'لا يوجد محتوى نصي محفوظ لهذا المورد.',
                })}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  );
}
