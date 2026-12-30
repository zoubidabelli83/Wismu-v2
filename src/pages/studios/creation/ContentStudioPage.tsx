import {
  ArrowDown,
  ArrowUp,
  Check,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AiProposalPanel } from '../../../components/studios/AiProposalPanel.tsx';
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
  Textarea,
} from '../../../components/ui/index.ts';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { useActiveProject } from '../../../hooks/useActiveProject.ts';
import {
  aiApi,
  designApi,
  type LearningContentSectionRecord,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';

interface LessonContentAiProposal {
  title: string;
  introduction: string;
  sections: Array<{
    heading: string;
    contentType: 'explanation' | 'example' | 'case-study' | 'summary' | 'reading' | 'exercise';
    body: string;
  }>;
  keyTakeaways: string[];
}

interface ContentStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

function mapAiProposalToSections(proposal: LessonContentAiProposal) {
  const mapped = proposal.sections.map((sec) => {
    const isExampleType =
      sec.contentType === 'example' ||
      sec.contentType === 'case-study' ||
      sec.contentType === 'exercise';
    return {
      heading: sec.heading.trim().slice(0, 240),
      explanation: isExampleType ? '' : sec.body.trim(),
      example: isExampleType ? sec.body.trim() : '',
      keyTakeaway: '',
    };
  });

  if (mapped.length > 0 && proposal.introduction.trim()) {
    const first = mapped[0];
    first.explanation = first.explanation
      ? `${proposal.introduction.trim()}\n\n${first.explanation}`
      : proposal.introduction.trim();
  }

  if (mapped.length > 0 && proposal.keyTakeaways.length > 0) {
    const summaryText = proposal.keyTakeaways.join(' • ');
    mapped[mapped.length - 1].keyTakeaway = summaryText;
  }

  return mapped;
}

export function ContentStudioPage({ onNavigate }: ContentStudioPageProps) {
  const { language, t } = usePreferences();
  const {
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    loadingProjects,
    refreshProjects,
  } = useActiveProject();

  const [sections, setSections] = useState<LearningContentSectionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mutatingId, setMutatingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const [heading, setHeading] = useState('');
  const [explanation, setExplanation] = useState('');
  const [example, setExample] = useState('');
  const [keyTakeaway, setKeyTakeaway] = useState('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editHeading, setEditHeading] = useState('');
  const [editExplanation, setEditExplanation] = useState('');
  const [editExample, setEditExample] = useState('');
  const [editKeyTakeaway, setEditKeyTakeaway] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [applyingProposal, setApplyingProposal] = useState(false);
  const [proposal, setProposal] = useState<{ model: string; data: LessonContentAiProposal } | null>(
    null,
  );

  const loadSections = useCallback(async () => {
    if (!selectedProjectId) {
      setSections([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await designApi.listContentSections(selectedProjectId);
      setSections(res.sections);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to load content sections.',
              fr: 'Impossible de charger les sections de contenu.',
              ar: 'تعذّر تحميل أقسام المحتوى.',
            }),
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, language]);

  useEffect(() => {
    setEditingId(null);
    setProposal(null);
    void loadSections();
  }, [loadSections]);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProjectId || !heading.trim()) return;
    setSaving(true);
    setError('');
    try {
      const res = await designApi.createContentSection(selectedProjectId, {
        heading: heading.trim().slice(0, 240),
        explanation: explanation.trim(),
        example: example.trim(),
        keyTakeaway: keyTakeaway.trim(),
        sortOrder: sections.length,
      });
      setSections((prev) => [...prev, res.section]);
      setHeading('');
      setExplanation('');
      setExample('');
      setKeyTakeaway('');
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to save content section.',
              fr: 'Impossible d’enregistrer la section.',
              ar: 'تعذّر حفظ قسم المحتوى.',
            }),
      );
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (section: LearningContentSectionRecord) => {
    setEditingId(section.id);
    setEditHeading(section.heading);
    setEditExplanation(section.explanation);
    setEditExample(section.example);
    setEditKeyTakeaway(section.keyTakeaway);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (id: number) => {
    if (!selectedProjectId || !editHeading.trim()) return;
    setMutatingId(id);
    setError('');
    try {
      const res = await designApi.updateContentSection(selectedProjectId, id, {
        heading: editHeading.trim().slice(0, 240),
        explanation: editExplanation.trim(),
        example: editExample.trim(),
        keyTakeaway: editKeyTakeaway.trim(),
      });
      setSections((prev) => prev.map((item) => (item.id === id ? res.section : item)));
      setEditingId(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to update content section.',
              fr: 'Impossible de mettre à jour la section.',
              ar: 'تعذّر تحديث قسم المحتوى.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const moveSection = async (index: number, direction: -1 | 1) => {
    if (!selectedProjectId) return;
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;

    const previous = sections;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const reindexed = next.map((item, idx) => ({ ...item, sortOrder: idx }));
    setSections(reindexed);
    setMutatingId(moved.id);
    setError('');

    try {
      await Promise.all([
        designApi.updateContentSection(selectedProjectId, reindexed[index].id, {
          sortOrder: index,
        }),
        designApi.updateContentSection(selectedProjectId, reindexed[target].id, {
          sortOrder: target,
        }),
      ]);
      setLastSavedAt(new Date());
    } catch (err) {
      setSections(previous);
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to reorder content sections.',
              fr: 'Impossible de réorganiser les sections.',
              ar: 'تعذّر إعادة ترتيب الأقسام.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const removeSection = async (id: number) => {
    if (!selectedProjectId) return;
    setMutatingId(id);
    setError('');
    try {
      await designApi.deleteContentSection(selectedProjectId, id);
      setSections((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) setEditingId(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to delete content section.',
              fr: 'Impossible de supprimer la section.',
              ar: 'تعذّر حذف قسم المحتوى.',
            }),
      );
    } finally {
      setMutatingId(null);
    }
  };

  const handleGenerateAi = async () => {
    if (!selectedProjectId) return;
    setAiLoading(true);
    setError('');
    try {
      const topicHint = heading.trim()
        ? `Focus specifically on: "${heading.trim()}".`
        : '';
      const existingSummary =
        sections.length > 0
          ? `Existing sections: ${sections.map((s) => s.heading).join('; ')}.`
          : '';
      const prompt = [
        `Draft structured lesson content sections for the project "${selectedProject?.title ?? 'Learning Project'}".`,
        selectedProject?.subject ? `Subject: ${selectedProject.subject}.` : '',
        selectedProject?.targetAudience ? `Target audience: ${selectedProject.targetAudience}.` : '',
        topicHint,
        existingSummary,
        'Include clear explanations, at least one concrete example or case study, and concise key takeaways.',
      ]
        .filter(Boolean)
        .join(' ');

      const res = await aiApi.generateProposal<LessonContentAiProposal>({
        task: 'lesson-content',
        projectId: selectedProjectId,
        studio: 'content',
        prompt,
        language,
      });
      setProposal({ model: res.proposal.model, data: res.proposal.data });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'AI drafting is unavailable right now.',
              fr: 'La rédaction IA est indisponible pour le moment.',
              ar: 'الصياغة بالذكاء الاصطناعي غير متاحة حالياً.',
            }),
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptProposal = async () => {
    if (!selectedProjectId || !proposal) return;
    setApplyingProposal(true);
    setError('');
    try {
      const mappedSections = mapAiProposalToSections(proposal.data);
      const baseSortOrder = sections.length;
      const created: LearningContentSectionRecord[] = [];
      for (let i = 0; i < mappedSections.length; i += 1) {
        const res = await designApi.createContentSection(selectedProjectId, {
          ...mappedSections[i],
          sortOrder: baseSortOrder + i,
        });
        created.push(res.section);
      }
      setSections((prev) => [...prev, ...created]);
      setProposal(null);
      setLastSavedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(language, {
              en: 'Unable to apply AI content proposal.',
              fr: 'Impossible d’appliquer la proposition IA.',
              ar: 'تعذّر اعتماد مقترح المحتوى.',
            }),
      );
    } finally {
      setApplyingProposal(false);
    }
  };

  return (
    <StudioLayout
      studioId="content"
      pillar="creation"
      title={t.nav.content}
      description={pickText(language, {
        en: 'Organize instructional content into structured sections pairing clear explanations, concrete examples, and key takeaways.',
        fr: 'Organisez les contenus en sections structurées combinant explications, exemples concrets et points clés.',
        ar: 'نظّم المحتوى التعليمي في أقسام مهيكلة تجمع بين الشروح الواضحة والأمثلة العملية والخلاصات الأساسية.',
      })}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
      headerActions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void handleGenerateAi()}
          disabled={!selectedProjectId || aiLoading || applyingProposal}
          startIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
        >
          {aiLoading
            ? pickText(language, { en: 'Drafting…', fr: 'Rédaction…', ar: 'جارٍ الصياغة…' })
            : pickText(language, {
                en: 'Draft with AI',
                fr: 'Rédiger avec l’IA',
                ar: 'صياغة بالذكاء الاصطناعي',
              })}
        </Button>
      }
    >
      <StructureProjectBar
        projects={projects}
        selectedProjectId={selectedProjectId}
        loading={loadingProjects || loading}
        onSelectProject={setSelectedProjectId}
        onRefresh={() => {
          void refreshProjects();
          void loadSections();
        }}
        onGoToProjects={() => onNavigate('projects')}
      />

      {error && (
        <Alert
          variant="error"
          title={pickText(language, { en: 'Action failed', fr: 'Échec de l’action', ar: 'تعذّر تنفيذ الإجراء' })}
          onDismiss={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {proposal && (
        <AiProposalPanel
          title={proposal.data.title}
          model={proposal.model}
          applying={applyingProposal}
          onAccept={() => void handleAcceptProposal()}
          onDiscard={() => setProposal(null)}
          onRegenerate={() => void handleGenerateAi()}
        >
          {proposal.data.introduction && (
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {proposal.data.introduction}
            </p>
          )}
          <div className="space-y-2.5">
            {proposal.data.sections.map((sec, idx) => (
              <div
                key={`${sec.heading}-${idx}`}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="teal">{sec.contentType}</Badge>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {sec.heading}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
          {proposal.data.keyTakeaways.length > 0 && (
            <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)]">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {pickText(language, {
                  en: 'Key takeaways',
                  fr: 'Points clés à retenir',
                  ar: 'الخلاصات الأساسية',
                })}
              </p>
              <ul className="list-disc ps-5 text-xs text-[var(--text-secondary)] space-y-0.5">
                {proposal.data.keyTakeaways.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </AiProposalPanel>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>
              {pickText(language, {
                en: 'Add Content Section',
                fr: 'Ajouter une section',
                ar: 'إضافة قسم محتوى',
              })}
            </CardTitle>
            <CardDescription>
              {pickText(language, {
                en: 'Pair conceptual explanation with an authentic worked example.',
                fr: 'Associez chaque explication à un exemple concret ou résolu.',
                ar: 'اربط كل شرح مفاهيمي بمثال عملي تطبيقي.',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleAdd(e)} className="space-y-4">
              <Input
                label={pickText(language, {
                  en: 'Section heading *',
                  fr: 'Titre de section *',
                  ar: 'عنوان القسم *',
                })}
                placeholder={pickText(language, {
                  en: 'e.g. Interpreting Confidence Intervals',
                  fr: 'ex. Interpréter un intervalle de confiance',
                  ar: 'مثال: تفسير فترات الثقة الإحصائية',
                })}
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                disabled={!selectedProjectId || saving}
              />
              <Textarea
                label={pickText(language, {
                  en: 'Explanation',
                  fr: 'Explication',
                  ar: 'الشرح والتوضيح',
                })}
                rows={4}
                placeholder={pickText(language, {
                  en: 'Core principles, definitions, and logical flow learners need.',
                  fr: 'Principes clés, définitions et enchaînement logique.',
                  ar: 'المبادئ الأساسية والتعريفات والتسلسل المنطقي للمتعلّم.',
                })}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                disabled={!selectedProjectId || saving}
              />
              <Textarea
                label={pickText(language, {
                  en: 'Concrete example',
                  fr: 'Exemple concret',
                  ar: 'مثال تطبيقي',
                })}
                rows={3}
                placeholder={pickText(language, {
                  en: 'Case scenario, worked problem, or real-world illustration.',
                  fr: 'Cas pratique, exercice résolu ou illustration réelle.',
                  ar: 'حالة عملية أو مسألة محلولة أو توضيح من الواقع.',
                })}
                value={example}
                onChange={(e) => setExample(e.target.value)}
                disabled={!selectedProjectId || saving}
              />
              <Input
                label={pickText(language, {
                  en: 'Key takeaway',
                  fr: 'Point clé à retenir',
                  ar: 'الخلاصة الأساسية',
                })}
                placeholder={pickText(language, {
                  en: 'One-sentence synthesis statement',
                  fr: 'Synthèse en une phrase',
                  ar: 'عبارة تلخيصية مركّزة',
                })}
                value={keyTakeaway}
                onChange={(e) => setKeyTakeaway(e.target.value)}
                disabled={!selectedProjectId || saving}
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={!selectedProjectId || !heading.trim() || saving}
                startIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                {saving
                  ? pickText(language, { en: 'Saving…', fr: 'Enregistrement…', ar: 'جارٍ الحفظ…' })
                  : pickText(language, {
                      en: 'Add Section',
                      fr: 'Ajouter la section',
                      ar: 'إضافة القسم',
                    })}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {pickText(language, {
                en: 'Structured Content Outline',
                fr: 'Plan de contenu structuré',
                ar: 'مخطط المحتوى المنظّم',
              })}
            </h2>
            <Badge variant="neutral" className="tabular-nums">
              {sections.length}
            </Badge>
          </div>

          {sections.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />}
              title={
                loading
                  ? pickText(language, {
                      en: 'Loading content sections…',
                      fr: 'Chargement des sections…',
                      ar: 'جارٍ تحميل أقسام المحتوى…',
                    })
                  : pickText(language, {
                      en: 'No content sections drafted',
                      fr: 'Aucune section rédigée',
                      ar: 'لم تتم إضافة أقسام محتوى بعد',
                    })
              }
              description={pickText(language, {
                en: 'Build a clear instructional sequence by adding sections, explanations, and worked examples, or draft a proposal with AI.',
                fr: 'Construisez une séquence claire en ajoutant des sections ou générez une proposition avec l’IA.',
                ar: 'ابنِ تسلسلاً تعليمياً واضحاً بإضافة الأقسام أو توليد مقترح بالذكاء الاصطناعي.',
              })}
            />
          ) : (
            <div className="space-y-4">
              {sections.map((section, idx) => {
                const isEditing = editingId === section.id;
                const isBusy = mutatingId === section.id;

                return (
                  <Card key={section.id}>
                    <CardContent className="p-5 space-y-3">
                      {isEditing ? (
                        <div className="space-y-3">
                          <Input
                            label={pickText(language, {
                              en: 'Section heading *',
                              fr: 'Titre de section *',
                              ar: 'عنوان القسم *',
                            })}
                            value={editHeading}
                            onChange={(e) => setEditHeading(e.target.value)}
                            disabled={isBusy}
                          />
                          <Textarea
                            label={pickText(language, {
                              en: 'Explanation',
                              fr: 'Explication',
                              ar: 'الشرح',
                            })}
                            rows={3}
                            value={editExplanation}
                            onChange={(e) => setEditExplanation(e.target.value)}
                            disabled={isBusy}
                          />
                          <Textarea
                            label={pickText(language, {
                              en: 'Concrete example',
                              fr: 'Exemple concret',
                              ar: 'مثال تطبيقي',
                            })}
                            rows={2}
                            value={editExample}
                            onChange={(e) => setEditExample(e.target.value)}
                            disabled={isBusy}
                          />
                          <Input
                            label={pickText(language, {
                              en: 'Key takeaway',
                              fr: 'Point clé à retenir',
                              ar: 'الخلاصة الأساسية',
                            })}
                            value={editKeyTakeaway}
                            onChange={(e) => setEditKeyTakeaway(e.target.value)}
                            disabled={isBusy}
                          />
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={cancelEdit}
                              disabled={isBusy}
                              startIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                            >
                              {pickText(language, { en: 'Cancel', fr: 'Annuler', ar: 'إلغاء' })}
                            </Button>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => void saveEdit(section.id)}
                              disabled={isBusy || !editHeading.trim()}
                              startIcon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
                            >
                              {pickText(language, { en: 'Save', fr: 'Enregistrer', ar: 'حفظ' })}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-xs font-semibold text-[var(--brand-secondary)] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                                {section.heading}
                              </h3>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEdit(section)}
                                disabled={isBusy}
                                aria-label={pickText(language, {
                                  en: 'Edit section',
                                  fr: 'Modifier',
                                  ar: 'تعديل القسم',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void moveSection(idx, -1)}
                                disabled={idx === 0 || isBusy}
                                aria-label={pickText(language, {
                                  en: 'Move up',
                                  fr: 'Monter',
                                  ar: 'تحريك لأعلى',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] disabled:opacity-35 cursor-pointer"
                              >
                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void moveSection(idx, 1)}
                                disabled={idx === sections.length - 1 || isBusy}
                                aria-label={pickText(language, {
                                  en: 'Move down',
                                  fr: 'Descendre',
                                  ar: 'تحريك لأسفل',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] disabled:opacity-35 cursor-pointer"
                              >
                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void removeSection(section.id)}
                                disabled={isBusy}
                                aria-label={pickText(language, {
                                  en: 'Delete section',
                                  fr: 'Supprimer',
                                  ar: 'حذف القسم',
                                })}
                                className="p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-fg)] disabled:opacity-35 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {section.explanation && (
                            <div className="space-y-1">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                                {pickText(language, {
                                  en: 'Explanation',
                                  fr: 'Explication',
                                  ar: 'الشرح',
                                })}
                              </p>
                              <p className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
                                {section.explanation}
                              </p>
                            </div>
                          )}

                          {section.example && (
                            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3 space-y-1">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand-secondary)]">
                                {pickText(language, {
                                  en: 'Example',
                                  fr: 'Exemple',
                                  ar: 'مثال',
                                })}
                              </p>
                              <p className="text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
                                {section.example}
                              </p>
                            </div>
                          )}

                          {section.keyTakeaway && (
                            <p className="text-xs font-medium text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                              <span className="text-[var(--text-primary)]">
                                {pickText(language, {
                                  en: 'Takeaway:',
                                  fr: 'À retenir :',
                                  ar: 'الخلاصة:',
                                })}{' '}
                              </span>
                              {section.keyTakeaway}
                            </p>
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </StudioLayout>
  );
}
