import { ArrowRight, GraduationCap, Mic, Search, Video } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import amphitheaterImage from '../../../assets/images/wismu_presence_amphitheater_1798407589932.jpg';
import publicSpeakingImage from '../../../assets/images/presence_public_speaking_1798408384594.jpg';
import teachingSeminarImage from '../../../assets/images/presence_teaching_seminar_1798408384694.jpg';
import { CoachingCycleBar } from '../../../components/presence/CoachingCycleBar.tsx';
import { FutureVideoAnalysisCard } from '../../../components/presence/FutureVideoAnalysisCard.tsx';
import { PresenceModuleView } from '../../../components/presence/PresenceModuleView.tsx';
import { StudioLayout } from '../../../components/studios/StudioLayout.tsx';
import {
  Alert,
  Badge,
  Button,
  Input,
  ProgressBar,
  Tabs,
} from '../../../components/ui/index.ts';
import { useAuth } from '../../../context/AuthContext.tsx';
import { usePreferences } from '../../../context/PreferencesContext.tsx';
import { ALL_PRESENCE_MODULES } from '../../../data/presencePublicSpeakingModules.ts';
import {
  presenceApi,
  type PresenceAttemptApiRecord,
  type PresenceCoachFeedbackApi,
} from '../../../services/api/wismuApi.ts';
import type { RouteId } from '../../../types/navigation.ts';
import {
  computeModuleProgressPercent,
  createEmptyModuleProgress,
  type CoachingStageId,
  type PresenceModuleProgress,
  type PresencePathwayId,
} from '../../../types/presence.ts';

type PresenceViewTab = 'overview' | 'teaching' | 'public-speaking' | 'video-analysis';

interface PresenceStudioPageProps {
  onNavigate: (route: RouteId) => void;
}

export function PresenceStudioPage({ onNavigate }: PresenceStudioPageProps) {
  const { language, dir, studioT } = usePreferences();
  const { isAuthenticated } = useAuth();
  const pt = studioT.presence;
  const [activeTab, setActiveTab] = useState<PresenceViewTab>('overview');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, PresenceModuleProgress>>({});
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [isSavingProgress, setIsSavingProgress] = useState(false);
  const [isCoaching, setIsCoaching] = useState(false);
  const [isSavingAttempt, setIsSavingAttempt] = useState(false);
  const [coachingError, setCoachingError] = useState<string | null>(null);
  const [moduleAttempts, setModuleAttempts] = useState<Record<string, PresenceAttemptApiRecord[]>>({});
  const [moduleFeedback, setModuleFeedback] = useState<Record<string, PresenceCoachFeedbackApi | null>>({});
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate persisted WISMU PRESENCE progress from PostgreSQL
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    presenceApi
      .listProgress()
      .then(({ progress }) => {
        if (!active) return;
        const next: Record<string, PresenceModuleProgress> = {};
        for (const item of progress) {
          const checks: Record<number, boolean> = {};
          for (const [k, v] of Object.entries(item.checkedAssessment ?? {})) {
            checks[Number(k)] = Boolean(v);
          }
          next[item.moduleKey] = {
            completedStages: item.completedStages ?? [],
            checkedAssessment: checks,
            practiceNotes: item.practiceNotes ?? '',
            feedbackNote: item.feedbackNote ?? '',
            improvementGoal: item.improvementGoal ?? '',
          };
        }
        setProgressMap(next);
      })
      .catch(() => {
        // Keep UI usable while reporting auth/network errors via coaching panel
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // Hydrate practice attempts & latest AI feedback for the opened module
  useEffect(() => {
    if (!isAuthenticated || !selectedModuleId) return;
    let active = true;
    setCoachingError(null);
    presenceApi
      .getModule(selectedModuleId)
      .then((res) => {
        if (!active) return;
        setModuleAttempts((prev) => ({ ...prev, [selectedModuleId]: res.attempts }));
        setModuleFeedback((prev) => ({ ...prev, [selectedModuleId]: res.latestFeedback }));
      })
      .catch(() => {
        // Silently preserve current local state if fetch fails temporarily
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, selectedModuleId]);

  const pathwayMeta: Record<
    PresencePathwayId,
    { code: string; title: string; description: string; image: string }
  > = {
    teaching: {
      code: pt.pathwayA.code,
      title: pt.pathwayA.title,
      description: pt.pathwayA.description,
      image: teachingSeminarImage,
    },
    'public-speaking': {
      code: pt.pathwayB.code,
      title: pt.pathwayB.title,
      description: pt.pathwayB.description,
      image: publicSpeakingImage,
    },
  };

  const getPathwayProgress = (pathway: PresencePathwayId) => {
    const list = ALL_PRESENCE_MODULES[pathway];
    if (list.length === 0) return { average: 0, started: 0, total: 0 };
    let sum = 0;
    let started = 0;
    for (const mod of list) {
      const pct = computeModuleProgressPercent(mod, progressMap[mod.id]);
      sum += pct;
      if (pct > 0) started += 1;
    }
    return { average: Math.round(sum / list.length), started, total: list.length };
  };

  const teachingStats = getPathwayProgress('teaching');
  const speakingStats = getPathwayProgress('public-speaking');

  const activePathway: PresencePathwayId | null =
    activeTab === 'teaching' || activeTab === 'public-speaking' ? activeTab : null;

  const selectedModule = useMemo(() => {
    if (!selectedModuleId || !activePathway) return null;
    return ALL_PRESENCE_MODULES[activePathway].find((m) => m.id === selectedModuleId) ?? null;
  }, [activePathway, selectedModuleId]);

  const filteredModules = useMemo(() => {
    if (!activePathway) return [];
    const list = ALL_PRESENCE_MODULES[activePathway];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        String(m.number) === q,
    );
  }, [activePathway, searchQuery]);

  const persistModuleProgress = (moduleId: string, next: PresenceModuleProgress) => {
    if (!isAuthenticated) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      setIsSavingProgress(true);
      const checkedAssessment: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(next.checkedAssessment)) {
        checkedAssessment[String(k)] = Boolean(v);
      }
      presenceApi
        .saveModuleProgress(moduleId, {
          completedStages: next.completedStages,
          checkedAssessment,
          practiceNotes: next.practiceNotes,
          feedbackNote: next.feedbackNote,
          improvementGoal: next.improvementGoal,
        })
        .then(() => {
          setLastSavedAt(new Date());
        })
        .catch(() => {
          // Leave local state intact; user can retry save via Log Practice Attempt
        })
        .finally(() => {
          setIsSavingProgress(false);
        });
    }, 350);
  };

  const updateModuleProgress = (
    moduleId: string,
    updater: (prev: PresenceModuleProgress) => PresenceModuleProgress,
  ) => {
    setProgressMap((prev) => {
      const current = prev[moduleId] ?? createEmptyModuleProgress();
      const updated = updater(current);
      persistModuleProgress(moduleId, updated);
      return { ...prev, [moduleId]: updated };
    });
    setLastSavedAt(new Date());
  };

  const handleSaveAttempt = async (moduleId: string) => {
    if (!isAuthenticated) return;
    const current = progressMap[moduleId] ?? createEmptyModuleProgress();
    if (current.practiceNotes.trim().length < 5) return;
    setIsSavingAttempt(true);
    setCoachingError(null);
    try {
      const checkedAssessment: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(current.checkedAssessment)) {
        checkedAssessment[String(k)] = Boolean(v);
      }
      const { attempt } = await presenceApi.recordAttempt(moduleId, {
        reflection: current.practiceNotes.trim(),
        checkedAssessment,
        improvementGoal: current.improvementGoal.trim() || undefined,
      });
      setModuleAttempts((prev) => ({
        ...prev,
        [moduleId]: [attempt, ...(prev[moduleId] ?? [])],
      }));
      setProgressMap((prev) => {
        const cur = prev[moduleId] ?? createEmptyModuleProgress();
        const stages = Array.from(new Set<CoachingStageId>([...cur.completedStages, 'practise']));
        return { ...prev, [moduleId]: { ...cur, completedStages: stages } };
      });
      setLastSavedAt(new Date());
    } catch (err) {
      setCoachingError(err instanceof Error ? err.message : 'Unable to save practice attempt.');
    } finally {
      setIsSavingAttempt(false);
    }
  };

  const handleRequestCoaching = async (moduleId: string) => {
    if (!isAuthenticated) return;
    const current = progressMap[moduleId] ?? createEmptyModuleProgress();
    if (current.practiceNotes.trim().length < 10) {
      setCoachingError('Please enter at least 10 characters in your practice reflection before requesting coaching.');
      return;
    }
    setIsCoaching(true);
    setCoachingError(null);
    try {
      const checkedAssessment: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(current.checkedAssessment)) {
        checkedAssessment[String(k)] = Boolean(v);
      }
      const { coaching } = await presenceApi.requestCoaching(moduleId, {
        reflection: current.practiceNotes.trim(),
        language,
        checkedAssessment,
        improvementGoal: current.improvementGoal.trim() || undefined,
      });
      setModuleFeedback((prev) => ({ ...prev, [moduleId]: coaching.feedback }));
      setModuleAttempts((prev) => ({
        ...prev,
        [moduleId]: [coaching.attempt, ...(prev[moduleId] ?? [])],
      }));
      setProgressMap((prev) => {
        const cur = prev[moduleId] ?? createEmptyModuleProgress();
        const stages = Array.from(
          new Set<CoachingStageId>([...cur.completedStages, 'practise', 'feedback']),
        );
        return {
          ...prev,
          [moduleId]: {
            ...cur,
            completedStages: stages,
            feedbackNote: coaching.feedback.feedbackSummary,
            improvementGoal:
              cur.improvementGoal.trim() ||
              coaching.feedback.improvementRecommendations[0]?.recommendation ||
              '',
          },
        };
      });
      setLastSavedAt(new Date());
    } catch (err) {
      setCoachingError(
        err instanceof Error ? err.message : 'Unable to generate coaching feedback right now.',
      );
    } finally {
      setIsCoaching(false);
    }
  };

  const handleToggleStage = (moduleId: string, stage: CoachingStageId) => {
    updateModuleProgress(moduleId, (prev) => {
      const exists = prev.completedStages.includes(stage);
      return {
        ...prev,
        completedStages: exists
          ? prev.completedStages.filter((s) => s !== stage)
          : [...prev.completedStages, stage],
      };
    });
  };

  const handleToggleCheck = (moduleId: string, index: number) => {
    updateModuleProgress(moduleId, (prev) => ({
      ...prev,
      checkedAssessment: {
        ...prev.checkedAssessment,
        [index]: !prev.checkedAssessment[index],
      },
    }));
  };

  const handleOpenPathway = (pathway: PresencePathwayId, moduleId?: string) => {
    setActiveTab(pathway);
    setSelectedModuleId(moduleId ?? null);
    setSearchQuery('');
  };

  const renderPathwayCatalog = (pathway: PresencePathwayId) => {
    const meta = pathwayMeta[pathway];
    const stats = pathway === 'teaching' ? teachingStats : speakingStats;
    const allModules = ALL_PRESENCE_MODULES[pathway];

    if (selectedModule) {
      const idx = allModules.findIndex((m) => m.id === selectedModule.id);
      const prevMod = idx > 0 ? allModules[idx - 1] : undefined;
      const nextMod = idx >= 0 && idx < allModules.length - 1 ? allModules[idx + 1] : undefined;

      return (
        <PresenceModuleView
          module={selectedModule}
          pathwayLabel={meta.title}
          pathwayImage={meta.image}
          totalInPathway={allModules.length}
          progress={progressMap[selectedModule.id] ?? createEmptyModuleProgress()}
          onToggleStage={(stage) => handleToggleStage(selectedModule.id, stage)}
          onToggleCheck={(index) => handleToggleCheck(selectedModule.id, index)}
          onUpdateField={(field, value) =>
            updateModuleProgress(selectedModule.id, (prev) => ({ ...prev, [field]: value }))
          }
          onBackToList={() => setSelectedModuleId(null)}
          onSelectPrev={prevMod ? () => setSelectedModuleId(prevMod.id) : undefined}
          onSelectNext={nextMod ? () => setSelectedModuleId(nextMod.id) : undefined}
          onOpenVideoPreview={() => {
            setSelectedModuleId(null);
            setActiveTab('video-analysis');
          }}
          canUseBackend={isAuthenticated}
          isSavingProgress={isSavingProgress}
          isCoaching={isCoaching}
          isSavingAttempt={isSavingAttempt}
          coachingError={coachingError}
          coachingFeedback={moduleFeedback[selectedModule.id] ?? null}
          attempts={moduleAttempts[selectedModule.id] ?? []}
          onRequestCoaching={() => handleRequestCoaching(selectedModule.id)}
          onSaveAttempt={() => handleSaveAttempt(selectedModule.id)}
        />
      );
    }

    return (
      <div className="space-y-6">
        {language !== 'en' && (
          <Alert variant="info" title={pt.brandTitle}>
            {studioT.common.curriculumLanguageNotice}
          </Alert>
        )}

        {/* Pathway Banner */}
        <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={pathway === 'teaching' ? 'teal' : 'navy'}>
                  {pt.pathwayLabel} {meta.code}
                </Badge>
                <Badge variant="neutral" className="tabular-nums">
                  {allModules.length} {pt.modulesCountUnit}
                </Badge>
              </div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] font-[var(--font-serif)]">
                {meta.title}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {meta.description}
              </p>
            </div>
            <ProgressBar
              value={stats.average}
              tone={pathway === 'teaching' ? 'teal' : 'navy'}
              showValue
              label={`${pt.sessionProgressAcross} ${stats.total} ${pt.modulesCountUnit} (${stats.started} ${pt.startedThisSession})`}
            />
          </div>
          <div className="lg:col-span-5 bg-[var(--wismu-navy-900)] min-h-[190px]">
            <img
              src={meta.image}
              alt={meta.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Search bar */}
        <div className="max-w-md">
          <Input
            startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={pt.searchModulesPlaceholder}
            aria-label={pt.searchModulesAria}
          />
        </div>

        {/* 14-Module Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModules.map((mod) => {
            const pct = computeModuleProgressPercent(mod, progressMap[mod.id]);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModuleId(mod.id)}
                className="group flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-start shadow-[var(--shadow-xs)] hover:border-[var(--brand-secondary)] hover:shadow-[var(--shadow-sm)] transition-all cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="bidi-ltr font-mono text-xs font-semibold text-[var(--brand-secondary)] tabular-nums"
                    >
                      {pathway === 'teaching' ? 'A' : 'B'} · {String(mod.number).padStart(2, '0')}
                    </span>
                    <ArrowRight
                      className={`h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--brand-secondary)] transition-colors ${
                        dir === 'rtl' ? 'scale-x-[-1]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3
                    dir="auto"
                    className="bidi-isolate text-base font-semibold text-[var(--text-primary)] leading-snug"
                  >
                    {mod.title}
                  </h3>
                  <p
                    dir="auto"
                    className="bidi-isolate text-xs leading-relaxed text-[var(--text-secondary)]"
                  >
                    {mod.subtitle}
                  </p>
                </div>

                <ProgressBar
                  value={pct}
                  tone={pathway === 'teaching' ? 'teal' : 'navy'}
                  showValue
                  label={pt.moduleProgress}
                />
              </button>
            );
          })}
        </div>

        {filteredModules.length === 0 && (
          <p className="text-sm text-[var(--text-muted)] py-6 text-center">{pt.noModulesMatch}</p>
        )}
      </div>
    );
  };

  return (
    <StudioLayout
      studioId="presence"
      pillar="development"
      title={pt.brandTitle}
      description={pt.subtitle}
      onNavigate={onNavigate}
      lastSavedAt={lastSavedAt}
    >
      <Tabs
        ariaLabel={pt.brandTitle}
        activeId={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          setSelectedModuleId(null);
          setSearchQuery('');
        }}
        items={[
          { id: 'overview', label: pt.tabOverview },
          {
            id: 'teaching',
            label: pt.tabTeaching,
            icon: <GraduationCap className="h-4 w-4" aria-hidden="true" />,
          },
          {
            id: 'public-speaking',
            label: pt.tabPublicSpeaking,
            icon: <Mic className="h-4 w-4" aria-hidden="true" />,
          },
          {
            id: 'video-analysis',
            label: pt.tabVideoAnalysis,
            icon: <Video className="h-4 w-4" aria-hidden="true" />,
          },
        ]}
      />

      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]">
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <Badge variant="gold">{pt.specialistBadge}</Badge>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] font-[var(--font-serif)]">
                  {pt.overviewHeading}
                </h2>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {pt.overviewBody}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => handleOpenPathway('teaching')}
                  startIcon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
                >
                  {pt.exploreTeaching}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenPathway('public-speaking')}
                  startIcon={<Mic className="h-4 w-4" aria-hidden="true" />}
                >
                  {pt.explorePublicSpeaking}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[var(--wismu-navy-900)] min-h-[240px]">
              {!heroImgFailed ? (
                <img
                  src={amphitheaterImage}
                  alt={pt.brandTitle}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  dir="ltr"
                  className="flex h-full w-full items-center justify-center p-6 text-white/80 text-sm"
                >
                  WISMU PRESENCE
                </div>
              )}
            </div>
          </div>

          <CoachingCycleBar />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {(['teaching', 'public-speaking'] as PresencePathwayId[]).map((id) => {
              const meta = pathwayMeta[id];
              const stats = id === 'teaching' ? teachingStats : speakingStats;
              const Icon = id === 'teaching' ? GraduationCap : Mic;
              return (
                <div
                  key={id}
                  className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] flex flex-col"
                >
                  <div className="h-44 bg-[var(--wismu-navy-900)] overflow-hidden">
                    <img
                      src={meta.image}
                      alt={meta.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={id === 'teaching' ? 'teal' : 'navy'}>
                          {pt.pathwayLabel} {meta.code} · 14 {pt.modulesCountUnit}
                        </Badge>
                        <Icon className="h-5 w-5 text-[var(--brand-secondary)]" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-semibold text-[var(--text-primary)] font-[var(--font-serif)]">
                        {meta.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {meta.description}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <ProgressBar
                        value={stats.average}
                        tone={id === 'teaching' ? 'teal' : 'navy'}
                        showValue
                        label={`${stats.started} / 14 ${pt.startedThisSession}`}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenPathway(id)}
                          endIcon={
                            <ArrowRight
                              className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                              aria-hidden="true"
                            />
                          }
                        >
                          {pt.openPathway}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleOpenPathway(id, ALL_PRESENCE_MODULES[id][0].id)
                          }
                        >
                          {pt.startModuleOne}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge variant="gold">{pt.videoPreview.calloutBadge}</Badge>
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {pt.videoPreview.calloutTitle}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">{pt.videoPreview.calloutBody}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('video-analysis')}
              startIcon={<Video className="h-4 w-4" aria-hidden="true" />}
              className="shrink-0"
            >
              {pt.videoPreview.viewPreviewButton}
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'teaching' && renderPathwayCatalog('teaching')}
      {activeTab === 'public-speaking' && renderPathwayCatalog('public-speaking')}
      {activeTab === 'video-analysis' && <FutureVideoAnalysisCard />}
    </StudioLayout>
  );
}
