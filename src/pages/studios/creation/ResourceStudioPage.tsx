import {
  BookOpen,
  Briefcase,
  Check,
  ClipboardCheck,
  ClipboardList,
  Download,
  FileSpreadsheet,
  FileText,
  FileType,
  GraduationCap,
  History,
  Lightbulb,
  ListChecks,
  Loader2,
  NotebookPen,
  PencilLine,
  Presentation,
  RotateCcw,
  Save,
  Sparkles,
  Table2,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { StructureProjectBar } from '../../../components/studios/StructureProjectBar.tsx';
import { StudioLayout } from '../../../components/studios/StudioLayout.tsx';
import { pickText } from '../../../components/studios/studioHelpers.ts';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  documentsApi,
  projectsApi,
  resourcesApi,
  resourceStudioApi,
  type CourseSessionRecord,
  type DocumentExportFormat,
  type LearningResourceType,
  type ObjectiveRecord,
  type ResourceGenerationProposal,
  type ResourceHistoryEntry,
  type ResourceRecord,
} from '../../../services/api/wismuApi.ts';
import type { Language, RouteId } from '../../../types/navigation.ts';

const RESOURCE_TYPES: Array<{
  id: LearningResourceType;
  icon: typeof FileText;
  label: { en: string; fr: string; ar: string };
}> = [
  { id: 'lesson-plan', icon: ClipboardList, label: { en: 'Detailed lesson plans', fr: 'Plans de leçon détaillés', ar: 'خطط دروس تفصيلية' } },
  { id: 'teaching-notes', icon: NotebookPen, label: { en: 'Teaching notes', fr: 'Notes d’enseignement', ar: 'ملاحظات التدريس' } },
  { id: 'learner-workbook', icon: BookOpen, label: { en: 'Learner workbooks', fr: 'Cahiers de l’apprenant', ar: 'كتيّبات المتعلّم' } },
  { id: 'course-outline', icon: ListChecks, label: { en: 'Course outlines', fr: 'Plans de cours', ar: 'مخططات المقررات' } },
  { id: 'presentation-slides', icon: Presentation, label: { en: 'Presentation slides', fr: 'Contenu de diapositives', ar: 'محتوى شرائح العرض' } },
  { id: 'worksheet', icon: FileSpreadsheet, label: { en: 'Worksheets', fr: 'Fiches de travail', ar: 'أوراق العمل' } },
  { id: 'classroom-activity', icon: Users, label: { en: 'Classroom activities', fr: 'Activités en classe', ar: 'أنشطة صفية' } },
  { id: 'practical-exercise', icon: Wrench, label: { en: 'Practical exercises', fr: 'Exercices pratiques', ar: 'تمارين عملية' } },
  { id: 'case-study', icon: Briefcase, label: { en: 'Case studies', fr: 'Études de cas', ar: 'دراسات حالة' } },
  { id: 'problem-solving-task', icon: Lightbulb, label: { en: 'Problem-solving tasks', fr: 'Résolution de problèmes', ar: 'مهام حل المشكلات' } },
  { id: 'quiz', icon: ClipboardCheck, label: { en: 'Quizzes', fr: 'Quiz', ar: 'اختبارات قصيرة' } },
  { id: 'examination', icon: GraduationCap, label: { en: 'Examinations', fr: 'Examens', ar: 'امتحانات' } },
  { id: 'assessment-rubric', icon: Table2, label: { en: 'Assessment rubrics', fr: 'Grilles d’évaluation', ar: 'سلالم التقدير' } },
  { id: 'trainer-guide', icon: FileText, label: { en: 'Trainer guides', fr: 'Guides du formateur', ar: 'أدلة المدرب' } },
  { id: 'student-handout', icon: FileText, label: { en: 'Student handouts', fr: 'Supports étudiant', ar: 'مذكرات الطالب' } },
];

type WorkflowStage = 'configure' | 'preview' | 'saved';

interface ResourceStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function ResourceStudioPage({ onNavigate }: ResourceStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  // Workspace data
  const [objectives, setObjectives] = useState<ObjectiveRecord[]>([]);
  const [sessions, setSessions] = useState<CourseSessionRecord[]>([]);
  const [savedResources, setSavedResources] = useState<ResourceRecord[]>([]);

  // 10 generation controls
  const [selectedType, setSelectedType] = useState<LearningResourceType>('lesson-plan');
  const [resourceTitle, setResourceTitle] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [outputLanguage, setOutputLanguage] = useState<Language>(language);
  const [difficulty, setDifficulty] = useState<'introductory' | 'standard' | 'challenging' | 'advanced'>('standard');
  const [length, setLength] = useState<'concise' | 'standard' | 'comprehensive'>('standard');
  const [tone, setTone] = useState<'academic' | 'practical' | 'supportive' | 'formal' | 'concise'>('practical');
  const [learningObjectiveId, setLearningObjectiveId] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [formattingPreferences, setFormattingPreferences] = useState('');
  const [references, setReferences] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  // Proposal -> Edit -> Accept -> Save workflow state
  const [workflowStage, setWorkflowStage] = useState<WorkflowStage>('configure');
  const [proposal, setProposal] = useState<ResourceGenerationProposal | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editChangeNote, setEditChangeNote] = useState('');

  // Editing an existing approved resource (always creates a new revision)
  const [editingResource, setEditingResource] = useState<ResourceRecord | null>(null);
  const [historyResource, setHistoryResource] = useState<ResourceRecord | null>(null);
  const [historyEntries, setHistoryEntries] = useState<ResourceHistoryEntry[]>([]);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [exportLanguage, setExportLanguage] = useState<Language>(language);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  useEffect(() => {
    setExportLanguage(language);
  }, [language]);

  const loadWorkspace = useCallback(async () => {
    if (!selectedProjectId) {
      setObjectives([]);
      setSessions([]);
      setSavedResources([]);
      return;
    }
    setError('');
    try {
      const ws = await projectsApi.getWorkspace(selectedProjectId);
      setObjectives(ws.workspace.objectives);
      setSessions(ws.workspace.sessions);
      setSavedResources(ws.workspace.resources);
      setTargetAudience((prev) => prev || ws.workspace.project.targetAudience || '');
      setEducationLevel((prev) => prev || ws.workspace.project.educationLevel || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load project workspace.');
    }
  }, [selectedProjectId]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const activeMeta = RESOURCE_TYPES.find((r) => r.id === selectedType) ?? RESOURCE_TYPES[0]!;

  const handleGenerate = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId) return;
    setGenerating(true);
    setError('');
    setNotice('');
    setEditingResource(null);
    try {
      const res = await resourceStudioApi.generate(selectedProjectId, {
        resourceType: selectedType,
        title: resourceTitle.trim() || undefined,
        targetAudience: targetAudience.trim() || undefined,
        educationLevel: educationLevel.trim() || undefined,
        language: outputLanguage,
        difficulty,
        length,
        tone,
        learningObjectiveId: learningObjectiveId ? Number(learningObjectiveId) : null,
        sessionId: sessionId || null,
        formattingPreferences: formattingPreferences.trim() || undefined,
        references: references.trim() || undefined,
        additionalInstructions: additionalInstructions.trim() || undefined,
      });
      setProposal(res.proposal);
      setEditTitle(res.proposal.resource.title);
      setEditContent(res.proposal.resource.markdownContent);
      setEditChangeNote('Approved from AI proposal after review');
      setWorkflowStage('preview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resource generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAcceptAndSave = async () => {
    if (!selectedProjectId || !editTitle.trim() || !editContent.trim()) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (editingResource) {
        const res = await resourceStudioApi.saveRevision(selectedProjectId, editingResource.id, {
          title: editTitle.trim(),
          content: editContent,
          targetAudience: targetAudience.trim() || editingResource.targetAudience,
          language: outputLanguage,
          changeNote: editChangeNote.trim() || `Updated to v${editingResource.version + 1}`,
        });
        setNotice(`Saved new revision v${res.resource.version} without overwriting earlier history.`);
        setEditingResource(null);
      } else {
        const res = await resourceStudioApi.accept(selectedProjectId, {
          resourceType: selectedType,
          title: editTitle.trim(),
          targetAudience: targetAudience.trim(),
          language: outputLanguage,
          instructions: additionalInstructions.trim() || formattingPreferences.trim(),
          content: editContent,
          status: 'approved',
          changeNote: editChangeNote.trim() || 'Initial approved resource',
        });
        setNotice(`Approved resource "${res.resource.title}" saved (v${res.resource.version}).`);
      }
      setProposal(null);
      setWorkflowStage('saved');
      setLastSavedAt(new Date());
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save resource.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartEditRevision = (item: ResourceRecord) => {
    setProposal(null);
    setEditingResource(item);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditChangeNote(`Revision after v${item.version}`);
    setOutputLanguage(item.language);
    setWorkflowStage('preview');
  };

  const handleOpenHistory = async (item: ResourceRecord) => {
    if (!selectedProjectId) return;
    setHistoryResource(item);
    setLoadingHistory(true);
    setError('');
    try {
      const res = await resourceStudioApi.listHistory(selectedProjectId, item.id);
      setHistoryEntries(res.history);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load resource history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleRestoreVersion = async (versionNumber: number) => {
    if (!selectedProjectId || !historyResource) return;
    setSaving(true);
    setError('');
    try {
      const res = await resourceStudioApi.restoreVersion(
        selectedProjectId,
        historyResource.id,
        versionNumber,
      );
      setNotice(`Restored v${versionNumber} as new revision v${res.resource.version}.`);
      await Promise.all([loadWorkspace(), handleOpenHistory(res.resource)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to restore version.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (item: ResourceRecord, format: 'md' | 'txt' | 'json') => {
    if (!selectedProjectId) return;
    setError('');
    try {
      await resourceStudioApi.exportFile(selectedProjectId, item.id, format);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to export resource file.');
    }
  };

  const handleDocumentExport = async (item: ResourceRecord, format: DocumentExportFormat) => {
    if (!selectedProjectId || exportingKey) return;
    setExportingKey(`${item.id}:${format}`);
    setError('');
    setNotice('');
    try {
      await documentsApi.exportResource(selectedProjectId, item.id, format, {
        language: exportLanguage,
      });
      const label = format.toUpperCase();
      setNotice(
        pickText(language, {
          en: `${label} exported for "${item.title}".`,
          fr: `Export ${label} téléchargé pour « ${item.title} ».`,
          ar: `تم تنزيل ملف ${label} للمورد «${item.title}».`,
        }),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to export formatted resource document.',
              fr: 'Impossible d’exporter le document mis en page.',
              ar: 'تعذّر تصدير المستند المنسّق للمورد.',
            }),
      );
    } finally {
      setExportingKey(null);
    }
  };

  const handleDeleteResource = async (resourceId: number) => {
    if (!selectedProjectId) return;
    setError('');
    try {
      await resourcesApi.remove(selectedProjectId, resourceId);
      setPendingDeleteId(null);
      if (historyResource?.id === resourceId) {
        setHistoryResource(null);
        setHistoryEntries([]);
      }
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete resource.');
    }
  };

  const steps: Array<{ id: WorkflowStage | 'accept'; label: string }> = [
    { id: 'configure', label: pickText(language, { en: '1. Generate', fr: '1. Générer', ar: '١. توليد' }) },
    { id: 'preview', label: pickText(language, { en: '2. Preview & Edit', fr: '2. Aperçu et édition', ar: '٢. معاينة وتعديل' }) },
    { id: 'accept', label: pickText(language, { en: '3. Accept & Save', fr: '3. Valider et sauver', ar: '٣. اعتماد وحفظ' }) },
    { id: 'saved', label: pickText(language, { en: '4. Export & Versions', fr: '4. Export et versions', ar: '٤. تصدير وإصدارات' }) },
  ];

  return (
    <StudioLayout
      studioId="resources"
      pillar="creation"
      title={t.nav.resources}
      description={pickText(language, {
        en: 'Generate, review, edit, approve, version, and export 15 types of learning resources grounded in your project architecture.',
        fr: 'Générez, révisez, éditez, validez, versionnez et exportez 15 types de ressources pédagogiques.',
        ar: 'ولّد وراجع وعدّل واعتمد وصدّر 15 نوعاً من الموارد التعليمية المبنية على هيكلة مشروعك المعتمدة.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
    >
      <div className="space-y-6">
        <StructureProjectBar
          projects={projects}
          selectedProjectId={selectedProjectId}
          loading={loadingProjects}
          onSelectProject={(id) => {
            setSelectedProjectId(id);
            setProposal(null);
            setEditingResource(null);
            setHistoryResource(null);
          }}
          onRefresh={() => {
            void refreshProjects();
            void loadWorkspace();
          }}
          onGoToProjects={() => onNavigate('projects')}
        />

        {/* Workflow Step Strip */}
        <div className="flex flex-wrap gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
          {steps.map((step) => {
            const active =
              (step.id === 'configure' && workflowStage === 'configure') ||
              (step.id === 'preview' && workflowStage === 'preview') ||
              (step.id === 'saved' && workflowStage === 'saved');
            return (
              <Badge key={step.id} variant={active ? 'teal' : 'neutral'}>
                {step.label}
              </Badge>
            );
          })}
        </div>

        {error && (
          <Alert
            variant="error"
            title={pickText(language, { en: 'Error', fr: 'Erreur', ar: 'خطأ' })}
            onDismiss={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {notice && (
          <Alert
            variant="success"
            title={pickText(language, { en: 'Success', fr: 'Succès', ar: 'تم بنجاح' })}
            onDismiss={() => setNotice('')}
          >
            {notice}
          </Alert>
        )}

        {/* 15 Resource Types Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {pickText(language, {
                en: 'Select Resource Type (15 formats)',
                fr: 'Choisir le type de ressource (15 formats)',
                ar: 'اختر نوع المورد التعليمي (15 نموذجاً)',
              })}
            </h2>
            <Badge variant="neutral" className="tabular-nums">
              {RESOURCE_TYPES.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {RESOURCE_TYPES.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === selectedType;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedType(item.id)}
                  aria-pressed={isSelected}
                  className={`flex items-center gap-2.5 rounded-[var(--radius-md)] border px-3 py-2.5 text-start transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)]/70 dark:bg-[var(--wismu-teal-900)]/35 text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? 'text-[var(--brand-secondary)]' : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium leading-tight">
                    {pickText(language, item.label)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Generation Controls Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {pickText(language, {
                en: `Generate: ${pickText(language, activeMeta.label)}`,
                fr: `Générer : ${pickText(language, activeMeta.label)}`,
                ar: `توليد: ${pickText(language, activeMeta.label)}`,
              })}
            </CardTitle>
            <CardDescription>
              {pickText(language, {
                en: 'Generated drafts remain unapproved proposals until you preview, edit, and click Accept & Save.',
                fr: 'Les brouillons générés restent des propositions tant que vous ne les validez pas.',
                ar: 'تبقى المخرجات المولّدة مقترحات غير معتمدة حتى تراجعها وتعدّلها وتضغط اعتماد وحفظ.',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label={pickText(language, { en: 'Resource title (optional)', fr: 'Titre (optionnel)', ar: 'عنوان المورد (اختياري)' })}
                  value={resourceTitle}
                  onChange={(e) => setResourceTitle(e.target.value)}
                />
                <Input
                  label={pickText(language, { en: 'Target audience', fr: 'Public cible', ar: 'الفئة المستهدفة' })}
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                />
                <Input
                  label={pickText(language, { en: 'Educational level', fr: 'Niveau éducatif', ar: 'المستوى التعليمي' })}
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Select
                  label={pickText(language, { en: 'Language', fr: 'Langue', ar: 'اللغة' })}
                  value={outputLanguage}
                  onChange={(e) => setOutputLanguage(e.target.value as Language)}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'fr', label: 'Français' },
                    { value: 'ar', label: 'العربية' },
                  ]}
                />
                <Select
                  label={pickText(language, { en: 'Difficulty', fr: 'Difficulté', ar: 'مستوى الصعوبة' })}
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                  options={[
                    { value: 'introductory', label: pickText(language, { en: 'Introductory', fr: 'Introductif', ar: 'تمهيدي' }) },
                    { value: 'standard', label: pickText(language, { en: 'Standard', fr: 'Standard', ar: 'متوسط' }) },
                    { value: 'challenging', label: pickText(language, { en: 'Challenging', fr: 'Exigeant', ar: 'تحدٍ عالٍ' }) },
                    { value: 'advanced', label: pickText(language, { en: 'Advanced', fr: 'Avancé', ar: 'متقدّم' }) },
                  ]}
                />
                <Select
                  label={pickText(language, { en: 'Length', fr: 'Longueur', ar: 'الطول' })}
                  value={length}
                  onChange={(e) => setLength(e.target.value as typeof length)}
                  options={[
                    { value: 'concise', label: pickText(language, { en: 'Concise', fr: 'Concis', ar: 'موجز' }) },
                    { value: 'standard', label: pickText(language, { en: 'Standard', fr: 'Standard', ar: 'قياسي' }) },
                    { value: 'comprehensive', label: pickText(language, { en: 'Comprehensive', fr: 'Complet', ar: 'شامل' }) },
                  ]}
                />
                <Select
                  label={pickText(language, { en: 'Tone', fr: 'Ton', ar: 'الأسلوب' })}
                  value={tone}
                  onChange={(e) => setTone(e.target.value as typeof tone)}
                  options={[
                    { value: 'practical', label: pickText(language, { en: 'Practical', fr: 'Pratique', ar: 'عملي' }) },
                    { value: 'academic', label: pickText(language, { en: 'Academic', fr: 'Académique', ar: 'أكاديمي' }) },
                    { value: 'supportive', label: pickText(language, { en: 'Supportive', fr: 'Bienveillant', ar: 'داعم' }) },
                    { value: 'formal', label: pickText(language, { en: 'Formal', fr: 'Formel', ar: 'رسمي' }) },
                    { value: 'concise', label: pickText(language, { en: 'Direct / Concise', fr: 'Direct / Concis', ar: 'مباشر ومختصر' }) },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label={pickText(language, { en: 'Learning objective', fr: 'Objectif d’apprentissage', ar: 'الهدف التعليمي' })}
                  value={learningObjectiveId}
                  onChange={(e) => setLearningObjectiveId(e.target.value)}
                  options={[
                    {
                      value: '',
                      label: pickText(language, {
                        en: 'All approved project objectives',
                        fr: 'Tous les objectifs approuvés',
                        ar: 'جميع أهداف المشروع المعتمدة',
                      }),
                    },
                    ...objectives.map((o) => ({
                      value: String(o.id),
                      label: `${o.actionVerb}: ${(o.statement || o.expectedPerformance).slice(0, 68)}`,
                    })),
                  ]}
                />
                <Select
                  label={pickText(language, { en: 'Related session', fr: 'Séance associée', ar: 'الجلسة المرتبطة' })}
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  options={[
                    {
                      value: '',
                      label: pickText(language, {
                        en: 'General / cross-session',
                        fr: 'Général / transversal',
                        ar: 'عام / عابر للجلسات',
                      }),
                    },
                    ...sessions.map((s) => ({
                      value: s.id,
                      label: `${s.title} (${s.durationMinutes} min)`,
                    })),
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={pickText(language, {
                    en: 'Formatting preferences',
                    fr: 'Préférences de mise en forme',
                    ar: 'تفضيلات التنسيق',
                  })}
                  value={formattingPreferences}
                  onChange={(e) => setFormattingPreferences(e.target.value)}
                  placeholder={pickText(language, {
                    en: 'e.g. Include timing table, checklists, and clear headings',
                    fr: 'ex. Tableau de minutage, listes à cocher et titres clairs',
                    ar: 'مثال: جدول زمني، قوائم تحقق، وعناوين واضحة',
                  })}
                />
                <Input
                  label={pickText(language, {
                    en: 'Verified references to cite (optional)',
                    fr: 'Références vérifiées à citer (opt.)',
                    ar: 'مراجع موثّقة للاستشهاد (اختياري)',
                  })}
                  value={references}
                  onChange={(e) => setReferences(e.target.value)}
                  placeholder={pickText(language, {
                    en: 'Only sources you provide here will be cited',
                    fr: 'Seules les sources fournies ici seront citées',
                    ar: 'سيُستشهد فقط بالمصادر التي تُدخلها هنا',
                  })}
                />
              </div>

              <Textarea
                label={pickText(language, {
                  en: 'Additional design instructions',
                  fr: 'Instructions pédagogiques complémentaires',
                  ar: 'تعليمات تصميم إضافية',
                })}
                rows={2}
                value={additionalInstructions}
                onChange={(e) => setAdditionalInstructions(e.target.value)}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--text-muted)]">
                  {selectedProject
                    ? `${selectedProject.title} • ${objectives.length} objectives • ${sessions.length} sessions`
                    : pickText(language, {
                        en: 'Select a project to generate aligned resources.',
                        fr: 'Sélectionnez un projet pour générer des ressources alignées.',
                        ar: 'اختر مشروعاً لتوليد موارد متوائمة معه.',
                      })}
                </span>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!selectedProjectId || generating}
                  startIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                >
                  {generating
                    ? pickText(language, { en: 'Generating with Gemini...', fr: 'Génération…', ar: 'جارٍ التوليد...' })
                    : pickText(language, {
                        en: 'Generate Resource Draft',
                        fr: 'Générer un brouillon',
                        ar: 'توليد مسودة المورد',
                      })}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Preview -> Edit -> Accept -> Save Panel */}
        {(proposal || editingResource) && (
          <Card className="border-[var(--brand-secondary)]/50">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>
                      {editingResource
                        ? pickText(language, {
                            en: `Edit Revision (v${editingResource.version} → v${editingResource.version + 1})`,
                            fr: `Nouvelle révision (v${editingResource.version} → v${editingResource.version + 1})`,
                            ar: `تعديل إصدار جديد (v${editingResource.version} ← v${editingResource.version + 1})`,
                          })
                        : pickText(language, {
                            en: 'Preview & Edit Generated Proposal',
                            fr: 'Aperçu et édition de la proposition',
                            ar: 'معاينة وتعديل المقترح المولّد',
                          })}
                    </CardTitle>
                    <Badge variant="warning">
                      {editingResource ? 'New Revision' : 'Unapproved Proposal'}
                    </Badge>
                    {proposal && <Badge variant="neutral">{proposal.model}</Badge>}
                  </div>
                  {proposal && (
                    <CardDescription>{proposal.resource.pedagogicalApproach}</CardDescription>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {proposal && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3 space-y-1">
                    <p className="font-semibold text-[var(--text-primary)]">
                      {pickText(language, {
                        en: 'Generated suggestions vs. verified inputs',
                        fr: 'Suggestions IA vs. données vérifiées',
                        ar: 'مقترحات مولّدة مقابل معلومات موثّقة',
                      })}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      {proposal.resource.generatedSuggestionsNote}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3 space-y-1">
                    <p className="font-semibold text-[var(--text-primary)]">
                      {pickText(language, {
                        en: 'Factuality & reference check',
                        fr: 'Vérification factuelle et sources',
                        ar: 'التحقق من الدقة والمراجع',
                      })}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      {proposal.resource.factualityCheckNote}
                    </p>
                    {proposal.resource.referencesCited.length > 0 && (
                      <p className="text-[var(--text-muted)]">
                        Refs: {proposal.resource.referencesCited.join('; ')}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={pickText(language, { en: 'Title', fr: 'Titre', ar: 'العنوان' })}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <Input
                  label={pickText(language, { en: 'Version note', fr: 'Note de version', ar: 'ملاحظة الإصدار' })}
                  value={editChangeNote}
                  onChange={(e) => setEditChangeNote(e.target.value)}
                />
              </div>

              <Textarea
                label={pickText(language, {
                  en: 'Editable resource content (Markdown)',
                  fr: 'Contenu éditable (Markdown)',
                  ar: 'محتوى المورد القابل للتعديل (Markdown)',
                })}
                rows={16}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="font-mono text-xs leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setProposal(null);
                    setEditingResource(null);
                    setWorkflowStage('configure');
                  }}
                >
                  {pickText(language, { en: 'Discard', fr: 'Annuler', ar: 'إلغاء' })}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={saving || !editTitle.trim() || !editContent.trim()}
                  onClick={() => void handleAcceptAndSave()}
                  startIcon={
                    editingResource ? (
                      <Save className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    )
                  }
                >
                  {saving
                    ? pickText(language, { en: 'Saving...', fr: 'Enregistrement…', ar: 'جارٍ الحفظ...' })
                    : editingResource
                      ? pickText(language, {
                          en: `Save Revision v${editingResource.version + 1}`,
                          fr: `Enregistrer v${editingResource.version + 1}`,
                          ar: `حفظ الإصدار v${editingResource.version + 1}`,
                        })
                      : pickText(language, {
                          en: 'Accept & Save to Library',
                          fr: 'Valider et enregistrer',
                          ar: 'اعتماد وحفظ في المكتبة',
                        })}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Saved Approved Resources & Versioning */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {pickText(language, {
                  en: 'Approved Resources & Version History',
                  fr: 'Ressources approuvées et historique',
                  ar: 'الموارد المعتمدة وسجل الإصدارات',
                })}
              </h2>
              <Badge variant="neutral" className="tabular-nums">
                {savedResources.length}
              </Badge>
            </div>
            {savedResources.length > 0 && (
              <div className="w-44">
                <Select
                  label={pickText(language, {
                    en: 'Export language',
                    fr: 'Langue d’export',
                    ar: 'لغة التصدير',
                  })}
                  value={exportLanguage}
                  disabled={exportingKey !== null}
                  onChange={(event) => setExportLanguage(event.target.value as Language)}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'fr', label: 'Français' },
                    { value: 'ar', label: 'العربية' },
                  ]}
                />
              </div>
            )}
          </div>

          {savedResources.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={pickText(language, {
                en: 'No approved resources saved yet',
                fr: 'Aucune ressource approuvée',
                ar: 'لا توجد موارد معتمدة بعد',
              })}
              description={pickText(language, {
                en: 'Generate a resource draft above, review it, and click Accept & Save to store and export it.',
                fr: 'Générez un brouillon ci-dessus, révisez-le et validez-le pour le sauvegarder.',
                ar: 'ولّد مسودة مورد أعلاه ثم راجعها واضغط اعتماد وحفظ لتخزينها وتصديرها.',
              })}
            />
          ) : (
            <div className="space-y-3">
              {savedResources.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </span>
                          <Badge variant="teal" className="tabular-nums">
                            v{item.version}
                          </Badge>
                          <Badge variant="neutral">{item.resourceType}</Badge>
                          <Badge variant="navy">{item.language.toUpperCase()}</Badge>
                          <Badge variant={item.status === 'approved' ? 'success' : 'warning'}>
                            {item.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                          {item.targetAudience || '—'} • {new Date(item.updatedAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStartEditRevision(item)}
                          startIcon={<PencilLine className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          {pickText(language, { en: 'New Revision', fr: 'Réviser', ar: 'إصدار جديد' })}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => void handleOpenHistory(item)}
                          startIcon={<History className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          {pickText(language, { en: 'History', fr: 'Historique', ar: 'السجل' })}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleDocumentExport(item, 'pdf')}
                          disabled={exportingKey !== null}
                          aria-busy={exportingKey === `${item.id}:pdf`}
                          aria-label={`${pickText(language, { en: 'Export PDF', fr: 'Exporter PDF', ar: 'تصدير PDF' })}: ${item.title}`}
                          startIcon={
                            exportingKey === `${item.id}:pdf` ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            )
                          }
                        >
                          PDF
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleDocumentExport(item, 'docx')}
                          disabled={exportingKey !== null}
                          aria-busy={exportingKey === `${item.id}:docx`}
                          aria-label={`${pickText(language, { en: 'Export DOCX', fr: 'Exporter DOCX', ar: 'تصدير DOCX' })}: ${item.title}`}
                          startIcon={
                            exportingKey === `${item.id}:docx` ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <FileType className="h-3.5 w-3.5" aria-hidden="true" />
                            )
                          }
                        >
                          DOCX
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleExport(item, 'md')}
                          startIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          MD
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleExport(item, 'txt')}
                        >
                          TXT
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleExport(item, 'json')}
                        >
                          JSON
                        </Button>
                        {pendingDeleteId === item.id ? (
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              onClick={() => void handleDeleteResource(item.id)}
                            >
                              {pickText(language, { en: 'Confirm', fr: 'Confirmer', ar: 'تأكيد' })}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setPendingDeleteId(null)}
                            >
                              {pickText(language, { en: 'Cancel', fr: 'Annuler', ar: 'إلغاء' })}
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(item.id)}
                            aria-label="Delete resource"
                            className="rounded-[var(--radius-sm)] p-1.5 text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Version History Drawer Card */}
        {historyResource && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    {pickText(language, {
                      en: `Version History: ${historyResource.title}`,
                      fr: `Historique : ${historyResource.title}`,
                      ar: `سجل الإصدارات: ${historyResource.title}`,
                    })}
                  </CardTitle>
                  <CardDescription>
                    {pickText(language, {
                      en: 'Restoring creates a new latest revision so no history is lost.',
                      fr: 'La restauration crée une nouvelle révision sans effacer l’historique.',
                      ar: 'الاستعادة تُنشئ إصداراً جديداً للحفاظ على كامل السجل دون فقدان.',
                    })}
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setHistoryResource(null)}
                >
                  {pickText(language, { en: 'Close', fr: 'Fermer', ar: 'إغلاق' })}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {loadingHistory ? (
                <p className="text-[var(--text-muted)]">Loading history...</p>
              ) : historyEntries.length === 0 ? (
                <p className="text-[var(--text-muted)]">No version snapshots recorded yet.</p>
              ) : (
                historyEntries.map((entry) => (
                  <div
                    key={entry.historyId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2.5"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Badge variant="teal" className="tabular-nums">
                          v{entry.resourceVersion}
                        </Badge>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {entry.title}
                        </span>
                      </div>
                      <p className="text-[var(--text-muted)]">
                        {entry.changeNote} • {new Date(entry.savedAt).toLocaleString()}
                      </p>
                    </div>
                    {entry.resourceVersion !== historyResource.version && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={saving}
                        onClick={() => void handleRestoreVersion(entry.resourceVersion)}
                        startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        {pickText(language, { en: 'Restore', fr: 'Restaurer', ar: 'استعادة' })}
                      </Button>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </StudioLayout>
  );
}
