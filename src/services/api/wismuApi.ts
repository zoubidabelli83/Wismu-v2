import type { AppUserProfile, UpdateProfilePayload } from '../../types/auth.ts';
import type { Language, ThemePreference } from '../../types/navigation.ts';
import { apiClient, apiDownload } from './client.ts';

export type BackendProjectStatus = 'draft' | 'active' | 'in-review' | 'completed' | 'archived';
export type BackendDeliveryFormat = 'face-to-face' | 'online' | 'blended';
export type BackendStageKey =
  | 'concept'
  | 'needs-analysis'
  | 'learning-objectives'
  | 'course-architecture'
  | 'methodology'
  | 'content'
  | 'activities'
  | 'assessment'
  | 'quality-review';

export interface UserPreferencesRecord {
  id: string;
  userId: number;
  language: Language;
  theme: ThemePreference;
  guidanceMode: string;
  notificationPreferences: Record<string, unknown>;
}

export interface ProjectRecord {
  id: number;
  publicId?: string;
  ownerId: number;
  title: string;
  subject: string;
  description: string;
  targetAudience: string;
  educationLevel: string;
  learnerCount: number;
  deliveryFormat: BackendDeliveryFormat;
  duration: string;
  instructionLanguage: Language;
  educationalContext: string;
  prerequisites: string;
  availableResources: string;
  learningConstraints: string;
  status: BackendProjectStatus;
  progressPercent: number;
  currentStage: BackendStageKey;
  conceptData: Record<string, unknown>;
  needsAnalysisData: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  title: string;
  subject?: string;
  description?: string;
  targetAudience?: string;
  educationLevel?: string;
  learnerCount?: number;
  deliveryFormat?: BackendDeliveryFormat;
  duration?: string;
  instructionLanguage?: Language;
  educationalContext?: string;
  prerequisites?: string;
  availableResources?: string;
  learningConstraints?: string;
  status?: BackendProjectStatus;
  progressPercent?: number;
  currentStage?: BackendStageKey;
  conceptData?: Record<string, unknown>;
  needsAnalysisData?: Record<string, unknown>;
}

export interface DashboardSummaryResponse {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  resourcesCreated: number;
}

export interface NeedsAnalysisRecord {
  id: string;
  projectId: number;
  ownerId: number;
  learnerProfile: string;
  priorKnowledge: string;
  learningGaps: string;
  learningContext: string;
  constraints: string;
  availableResources: string;
  updatedAt: string;
}

export interface CourseModuleRecord {
  id: string;
  projectId: number;
  ownerId: number;
  title: string;
  description: string;
  sequenceOrder: number;
  estimatedDurationMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CourseSessionRecord {
  id: string;
  moduleId: string;
  projectId: number;
  ownerId: number;
  title: string;
  description: string;
  learningOutcomes: string[];
  durationMinutes: number;
  sequenceOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface LearningContentRecord {
  id: string;
  sessionId: string;
  projectId: number;
  ownerId: number;
  title: string;
  contentType:
    | 'explanation'
    | 'example'
    | 'case-study'
    | 'summary'
    | 'reading'
    | 'media-script'
    | 'exercise'
    | 'other';
  contentBody: string;
  sequenceOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ObjectiveRecord {
  id: number;
  projectId: number;
  domain: string;
  actionVerb: string;
  expectedPerformance: string;
  conditions: string;
  criteriaForSuccess: string;
  statement: string;
  sortOrder: number;
}

export interface ActivityRecord {
  id: number;
  projectId: number;
  category: string;
  title: string;
  durationMinutes: number;
  instructions: string;
  facilitationNotes: string;
  expectedOutput: string;
  resources: string;
  sortOrder: number;
}

export interface AssessmentRecord {
  id: number;
  projectId: number;
  type: string;
  title: string;
  linkedOutcome: string;
  timing: string;
  weightPercent: number;
  instructions: string;
  criteria: string;
  sortOrder: number;
}

export interface ResourceRecord {
  id: number;
  projectId: number;
  resourceType: string;
  title: string;
  targetAudience: string;
  language: Language;
  instructions: string;
  filePath: string;
  content: string;
  version: number;
  status: 'draft' | 'in-review' | 'approved' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface QualityReportRecord {
  id: string;
  projectId: number;
  alignmentScore: number;
  findings: Record<string, unknown>[];
  recommendations: Record<string, unknown>[];
  createdAt: string;
}

export interface VersionRecord {
  id: number;
  projectId: number;
  versionNumber: number;
  label: string;
  createdAt: string;
  snapshot?: Record<string, unknown>;
}

export interface LearningContentSectionRecord {
  id: number;
  projectId: number;
  heading: string;
  explanation: string;
  example: string;
  keyTakeaway: string;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ImprovementEntryRecord {
  id: number;
  projectId: number;
  ownerId: number;
  entryType: 'feedback' | 'improvement';
  source: string;
  title: string;
  targetArea: string;
  priority: 'low' | 'medium' | 'high';
  status: 'planned' | 'in-progress' | 'completed' | 'deferred';
  observation: string;
  reflection: string;
  decision: string;
  createdAt: string;
  updatedAt: string;
}

export interface QualityReviewRecord {
  id: number;
  projectId: number;
  categoryKey: string;
  status: string;
  evidenceNotes: string;
  updatedAt: string;
}

export interface ProjectWorkspacePayload {
  project: ProjectRecord;
  needsAnalysis: NeedsAnalysisRecord | null;
  objectives: ObjectiveRecord[];
  modules: CourseModuleRecord[];
  sessions: CourseSessionRecord[];
  contents: LearningContentRecord[];
  contentSections?: LearningContentSectionRecord[];
  activities: ActivityRecord[];
  assessments: AssessmentRecord[];
  methodology?: MethodologyRecord | null;
  resources: ResourceRecord[];
  qualityReviews?: QualityReviewRecord[];
  qualityReports: QualityReportRecord[];
  versions: VersionRecord[];
}

export const authApi = {
  me: () =>
    apiClient.get<{ user: AppUserProfile; preferences?: UserPreferencesRecord | null }>(
      '/api/v1/auth/me',
    ),
  getProfile: () => apiClient.get<{ profile: AppUserProfile }>('/api/v1/profile'),
  updateProfile: (payload: UpdateProfilePayload) =>
    apiClient.patch<{ profile: AppUserProfile }>('/api/v1/profile', payload),
  getPreferences: () =>
    apiClient.get<{ preferences: UserPreferencesRecord | null }>('/api/v1/profile/preferences'),
  updatePreferences: (payload: {
    language?: Language;
    theme?: ThemePreference;
    guidanceMode?: string;
    notificationPreferences?: Record<string, unknown>;
  }) =>
    apiClient.put<{ preferences: UserPreferencesRecord }>('/api/v1/profile/preferences', payload),
};

export const projectsApi = {
  summary: () => apiClient.get<{ summary: DashboardSummaryResponse }>('/api/v1/projects/summary'),
  list: (params?: { status?: BackendProjectStatus; limit?: number; offset?: number }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.limit !== undefined) qs.set('limit', String(params.limit));
    if (params?.offset !== undefined) qs.set('offset', String(params.offset));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiClient.get<{ projects: ProjectRecord[]; total: number }>(`/api/v1/projects${suffix}`);
  },
  getById: (projectId: number) =>
    apiClient.get<{ project: ProjectRecord }>(`/api/v1/projects/${projectId}`),
  getWorkspace: (projectId: number) =>
    apiClient.get<{ workspace: ProjectWorkspacePayload }>(`/api/v1/projects/${projectId}/workspace`),
  syncWorkspace: (
    projectId: number,
    payload: {
      status?: BackendProjectStatus;
      progressPercent?: number;
      currentStage?: BackendStageKey;
      versionLabel?: string;
      dirtyStages: string[];
      brief?: {
        targetAudience?: string;
        constraints?: string;
        availableResources?: string;
      };
      stages: Record<string, unknown>;
    },
  ) =>
    apiClient.put<{ version: VersionRecord; workspace: ProjectWorkspacePayload }>(
      `/api/v1/projects/${projectId}/workspace/sync`,
      payload,
    ),
  create: (payload: CreateProjectPayload) =>
    apiClient.post<{ project: ProjectRecord }>('/api/v1/projects', payload),
  update: (projectId: number, payload: Partial<CreateProjectPayload>) =>
    apiClient.patch<{ project: ProjectRecord }>(`/api/v1/projects/${projectId}`, payload),
  archive: (projectId: number) =>
    apiClient.post<{ project: ProjectRecord }>(`/api/v1/projects/${projectId}/archive`),
  duplicate: (projectId: number) =>
    apiClient.post<{ project: ProjectRecord }>(`/api/v1/projects/${projectId}/duplicate`),
  remove: (projectId: number) => apiClient.delete<void>(`/api/v1/projects/${projectId}`),
};

export const designApi = {
  getNeedsAnalysis: (projectId: number) =>
    apiClient.get<{ needsAnalysis: NeedsAnalysisRecord | null }>(
      `/api/v1/projects/${projectId}/needs-analysis`,
    ),
  saveNeedsAnalysis: (
    projectId: number,
    payload: Partial<
      Pick<
        NeedsAnalysisRecord,
        | 'learnerProfile'
        | 'priorKnowledge'
        | 'learningGaps'
        | 'learningContext'
        | 'constraints'
        | 'availableResources'
      >
    >,
  ) =>
    apiClient.put<{ needsAnalysis: NeedsAnalysisRecord }>(
      `/api/v1/projects/${projectId}/needs-analysis`,
      payload,
    ),

  listModules: (projectId: number) =>
    apiClient.get<{ modules: CourseModuleRecord[] }>(`/api/v1/projects/${projectId}/modules`),
  createModule: (
    projectId: number,
    payload: {
      title: string;
      description?: string;
      sequenceOrder?: number;
      estimatedDurationMinutes?: number;
    },
  ) => apiClient.post<{ module: CourseModuleRecord }>(`/api/v1/projects/${projectId}/modules`, payload),
  updateModule: (
    projectId: number,
    moduleId: string,
    payload: Partial<{
      title: string;
      description: string;
      sequenceOrder: number;
      estimatedDurationMinutes: number;
    }>,
  ) =>
    apiClient.patch<{ module: CourseModuleRecord }>(
      `/api/v1/projects/${projectId}/modules/${moduleId}`,
      payload,
    ),
  deleteModule: (projectId: number, moduleId: string) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/modules/${moduleId}`),

  listSessions: (projectId: number, moduleId: string) =>
    apiClient.get<{ sessions: CourseSessionRecord[] }>(
      `/api/v1/projects/${projectId}/modules/${moduleId}/sessions`,
    ),
  createSession: (
    projectId: number,
    moduleId: string,
    payload: {
      title: string;
      description?: string;
      learningOutcomes?: string[];
      durationMinutes?: number;
      sequenceOrder?: number;
    },
  ) =>
    apiClient.post<{ session: CourseSessionRecord }>(
      `/api/v1/projects/${projectId}/modules/${moduleId}/sessions`,
      payload,
    ),
  updateSession: (
    projectId: number,
    sessionId: string,
    payload: Partial<{
      title: string;
      description: string;
      learningOutcomes: string[];
      durationMinutes: number;
      sequenceOrder: number;
    }>,
  ) =>
    apiClient.patch<{ session: CourseSessionRecord }>(
      `/api/v1/projects/${projectId}/sessions/${sessionId}`,
      payload,
    ),
  deleteSession: (projectId: number, sessionId: string) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/sessions/${sessionId}`),

  listContents: (projectId: number, sessionId: string) =>
    apiClient.get<{ contents: LearningContentRecord[] }>(
      `/api/v1/projects/${projectId}/sessions/${sessionId}/contents`,
    ),
  createContent: (
    projectId: number,
    sessionId: string,
    payload: {
      title: string;
      contentType?: LearningContentRecord['contentType'];
      contentBody?: string;
      sequenceOrder?: number;
    },
  ) =>
    apiClient.post<{ content: LearningContentRecord }>(
      `/api/v1/projects/${projectId}/sessions/${sessionId}/contents`,
      payload,
    ),
  updateContent: (
    projectId: number,
    contentId: string,
    payload: Partial<{
      title: string;
      contentType: LearningContentRecord['contentType'];
      contentBody: string;
      sequenceOrder: number;
    }>,
  ) =>
    apiClient.patch<{ content: LearningContentRecord }>(
      `/api/v1/projects/${projectId}/contents/${contentId}`,
      payload,
    ),
  deleteContent: (projectId: number, contentId: string) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/contents/${contentId}`),

  listObjectives: (projectId: number) =>
    apiClient.get<{ objectives: ObjectiveRecord[] }>(`/api/v1/projects/${projectId}/objectives`),
  createObjective: (projectId: number, payload: Record<string, unknown>) =>
    apiClient.post<{ objective: ObjectiveRecord }>(`/api/v1/projects/${projectId}/objectives`, payload),
  updateObjective: (projectId: number, id: number, payload: Record<string, unknown>) =>
    apiClient.patch<{ objective: ObjectiveRecord }>(
      `/api/v1/projects/${projectId}/objectives/${id}`,
      payload,
    ),
  deleteObjective: (projectId: number, id: number) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/objectives/${id}`),

  listContentSections: (projectId: number) =>
    apiClient.get<{ sections: LearningContentSectionRecord[] }>(
      `/api/v1/projects/${projectId}/content`,
    ),
  createContentSection: (
    projectId: number,
    payload: {
      heading: string;
      explanation?: string;
      example?: string;
      keyTakeaway?: string;
      sortOrder?: number;
    },
  ) =>
    apiClient.post<{ section: LearningContentSectionRecord }>(
      `/api/v1/projects/${projectId}/content`,
      payload,
    ),
  updateContentSection: (
    projectId: number,
    id: number,
    payload: Partial<{
      heading: string;
      explanation: string;
      example: string;
      keyTakeaway: string;
      sortOrder: number;
    }>,
  ) =>
    apiClient.patch<{ section: LearningContentSectionRecord }>(
      `/api/v1/projects/${projectId}/content/${id}`,
      payload,
    ),
  deleteContentSection: (projectId: number, id: number) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/content/${id}`),

  listActivities: (projectId: number) =>
    apiClient.get<{ activities: ActivityRecord[] }>(`/api/v1/projects/${projectId}/activities`),
  createActivity: (projectId: number, payload: Record<string, unknown>) =>
    apiClient.post<{ activity: ActivityRecord }>(`/api/v1/projects/${projectId}/activities`, payload),
  updateActivity: (projectId: number, id: number, payload: Record<string, unknown>) =>
    apiClient.patch<{ activity: ActivityRecord }>(
      `/api/v1/projects/${projectId}/activities/${id}`,
      payload,
    ),
  deleteActivity: (projectId: number, id: number) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/activities/${id}`),

  listAssessments: (projectId: number) =>
    apiClient.get<{ assessments: AssessmentRecord[] }>(`/api/v1/projects/${projectId}/assessments`),
  createAssessment: (projectId: number, payload: Record<string, unknown>) =>
    apiClient.post<{ assessment: AssessmentRecord }>(
      `/api/v1/projects/${projectId}/assessments`,
      payload,
    ),
  updateAssessment: (projectId: number, id: number, payload: Record<string, unknown>) =>
    apiClient.patch<{ assessment: AssessmentRecord }>(
      `/api/v1/projects/${projectId}/assessments/${id}`,
      payload,
    ),
  deleteAssessment: (projectId: number, id: number) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/assessments/${id}`),
};

export const improvementsApi = {
  list: (projectId: number) =>
    apiClient.get<{ entries: ImprovementEntryRecord[] }>(
      `/api/v1/projects/${projectId}/improvements`,
    ),
  create: (
    projectId: number,
    payload: {
      entryType?: 'feedback' | 'improvement';
      source?: string;
      title: string;
      targetArea?: string;
      priority?: 'low' | 'medium' | 'high';
      status?: 'planned' | 'in-progress' | 'completed' | 'deferred';
      observation?: string;
      reflection?: string;
      decision?: string;
    },
  ) =>
    apiClient.post<{ entry: ImprovementEntryRecord }>(
      `/api/v1/projects/${projectId}/improvements`,
      payload,
    ),
  update: (
    projectId: number,
    id: number,
    payload: Partial<{
      entryType: 'feedback' | 'improvement';
      source: string;
      title: string;
      targetArea: string;
      priority: 'low' | 'medium' | 'high';
      status: 'planned' | 'in-progress' | 'completed' | 'deferred';
      observation: string;
      reflection: string;
      decision: string;
    }>,
  ) =>
    apiClient.patch<{ entry: ImprovementEntryRecord }>(
      `/api/v1/projects/${projectId}/improvements/${id}`,
      payload,
    ),
  remove: (projectId: number, id: number) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/improvements/${id}`),
};

export const resourcesApi = {
  list: (projectId: number) =>
    apiClient.get<{ resources: ResourceRecord[] }>(`/api/v1/projects/${projectId}/resources`),
  getById: (projectId: number, id: number) =>
    apiClient.get<{ resource: ResourceRecord }>(`/api/v1/projects/${projectId}/resources/${id}`),
  create: (
    projectId: number,
    payload: {
      resourceType: string;
      title: string;
      targetAudience?: string;
      language?: Language;
      instructions?: string;
      filePath?: string;
      content?: string;
      version?: number;
      status?: 'draft' | 'in-review' | 'approved' | 'archived';
    },
  ) =>
    apiClient.post<{ resource: ResourceRecord }>(`/api/v1/projects/${projectId}/resources`, payload),
  update: (projectId: number, id: number, payload: Record<string, unknown>) =>
    apiClient.patch<{ resource: ResourceRecord }>(
      `/api/v1/projects/${projectId}/resources/${id}`,
      payload,
    ),
  remove: (projectId: number, id: number) =>
    apiClient.delete<void>(`/api/v1/projects/${projectId}/resources/${id}`),
};

export const qualityApi = {
  listReports: (projectId: number) =>
    apiClient.get<{ reports: QualityReportRecord[] }>(
      `/api/v1/projects/${projectId}/quality-reports`,
    ),
  createReport: (
    projectId: number,
    payload: {
      alignmentScore: number;
      findings?: Record<string, unknown>[];
      recommendations?: Record<string, unknown>[];
    },
  ) =>
    apiClient.post<{ report: QualityReportRecord }>(
      `/api/v1/projects/${projectId}/quality-reports`,
      payload,
    ),
};

export const versionsApi = {
  list: (projectId: number) =>
    apiClient.get<{ versions: VersionRecord[] }>(`/api/v1/projects/${projectId}/versions`),
  getById: (projectId: number, id: number) =>
    apiClient.get<{ version: VersionRecord }>(`/api/v1/projects/${projectId}/versions/${id}`),
  create: (projectId: number, label: string) =>
    apiClient.post<{ version: VersionRecord }>(`/api/v1/projects/${projectId}/versions`, { label }),
  restore: (projectId: number, id: number) =>
    apiClient.post<{ project: ProjectRecord; backupVersion: VersionRecord }>(
      `/api/v1/projects/${projectId}/versions/${id}/restore`,
    ),
};

export const presenceApi = {
  listModules: (pathway?: 'teaching' | 'public-speaking') => {
    const qs = pathway ? `?pathway=${pathway}` : '';
    return apiClient.get<{ modules: Record<string, unknown>[] }>(`/api/v1/presence/modules${qs}`);
  },
  getPathways: () =>
    apiClient.get<{
      pathways: Record<
        'teaching' | 'public-speaking',
        {
          id: 'teaching' | 'public-speaking';
          code: string;
          name: string;
          totalModules: number;
          completedModules: number;
          inProgressModules: number;
          averagePercent: number;
          practiceAttempts: number;
        }
      >;
    }>('/api/v1/presence/pathways'),
  getModule: (moduleKey: string) =>
    apiClient.get<{
      module: Record<string, unknown>;
      progress: PresenceModuleApiState;
      attempts: PresenceAttemptApiRecord[];
      latestFeedback: PresenceCoachFeedbackApi | null;
    }>(`/api/v1/presence/modules/${encodeURIComponent(moduleKey)}`),
  listProgress: () =>
    apiClient.get<{
      progress: PresenceModuleApiState[];
      pathways?: Record<string, unknown>;
    }>('/api/v1/presence/progress'),
  saveProgress: (payload: {
    moduleId: string;
    completionStatus?: 'not-started' | 'in-progress' | 'completed';
    practiceNotes?: string;
    feedback?: string;
  }) => apiClient.put<{ item: Record<string, unknown> }>('/api/v1/presence/progress', payload),
  saveModuleProgress: (
    moduleKey: string,
    payload: {
      completedStages?: Array<'learn' | 'observe' | 'practise' | 'feedback' | 'improve'>;
      checkedAssessment?: Record<string, boolean>;
      practiceNotes?: string;
      feedbackNote?: string;
      improvementGoal?: string;
    },
  ) =>
    apiClient.put<{ progress: PresenceModuleApiState }>(
      `/api/v1/presence/modules/${encodeURIComponent(moduleKey)}/progress`,
      payload,
    ),
  listAttempts: (moduleKey: string) =>
    apiClient.get<{ attempts: PresenceAttemptApiRecord[] }>(
      `/api/v1/presence/modules/${encodeURIComponent(moduleKey)}/attempts`,
    ),
  recordAttempt: (
    moduleKey: string,
    payload: {
      reflection: string;
      checkedAssessment?: Record<string, boolean>;
      improvementGoal?: string;
    },
  ) =>
    apiClient.post<{ attempt: PresenceAttemptApiRecord }>(
      `/api/v1/presence/modules/${encodeURIComponent(moduleKey)}/attempts`,
      payload,
    ),
  requestCoaching: (
    moduleKey: string,
    payload: {
      reflection: string;
      language?: Language;
      checkedAssessment?: Record<string, boolean>;
      improvementGoal?: string;
      contextNote?: string;
    },
  ) =>
    apiClient.post<{
      coaching: {
        interactionId: string;
        model: string;
        latencyMs: number;
        feedback: PresenceCoachFeedbackApi;
        attempt: PresenceAttemptApiRecord;
      };
    }>(`/api/v1/presence/modules/${encodeURIComponent(moduleKey)}/coach`, payload, {
      timeoutMs: 35000,
    }),
  getHistory: (pathway?: 'teaching' | 'public-speaking') => {
    const qs = pathway ? `?pathway=${pathway}` : '';
    return apiClient.get<{ history: Record<string, unknown> }>(`/api/v1/presence/history${qs}`);
  },
  getVideoArchitecture: () =>
    apiClient.get<{ architecture: Record<string, unknown> }>(
      '/api/v1/presence/video-analysis/architecture',
    ),
};

export interface PresenceModuleApiState {
  moduleId: string;
  moduleKey: string;
  pathway: 'teaching' | 'public-speaking';
  completionStatus: 'not-started' | 'in-progress' | 'completed';
  completedStages: Array<'learn' | 'observe' | 'practise' | 'feedback' | 'improve'>;
  checkedAssessment: Record<string, boolean>;
  practiceNotes: string;
  feedbackNote: string;
  improvementGoal: string;
  percentComplete: number;
  updatedAt: string | null;
}

export interface PresenceCoachFeedbackApi {
  pathway: 'teaching' | 'public-speaking';
  moduleKey: string;
  focusArea: string;
  feedbackSummary: string;
  observableStrengths: string[];
  personalisedFeedback: string;
  improvementRecommendations: Array<{
    area: string;
    recommendation: string;
    observableCue: string;
  }>;
  reflectionPrompts: string[];
  practicePrompt: string;
  ethicalGuardrailNote: string;
}

export interface PresenceAttemptApiRecord {
  id: number;
  moduleKey: string;
  pathway: 'teaching' | 'public-speaking';
  exerciseTitle: string;
  reflection: string;
  checkedCount: number;
  totalChecks: number;
  improvementGoal: string;
  aiFeedback: PresenceCoachFeedbackApi | null;
  createdAt: string;
}

export type AiTaskType =
  | 'instructional-design'
  | 'needs-analysis'
  | 'learning-objectives'
  | 'course-architecture'
  | 'methodology'
  | 'lesson-content'
  | 'learning-activity'
  | 'assessment'
  | 'rubric'
  | 'quality-review'
  | 'presence-coaching';

export interface AiProposalResponse<T = Record<string, unknown>> {
  proposal: {
    interactionId: string;
    requestId: number;
    task: AiTaskType;
    status: 'proposal';
    requiresUserConfirmation: true;
    model: string;
    latencyMs: number;
    data: T;
    usage: {
      requestsLastMinute: number;
      requestsLast24Hours: number;
      limitPerMinute: number;
      limitPerDay: number;
      remainingToday: number;
    };
  };
}

export const aiApi = {
  status: () =>
    apiClient.get<{
      status: {
        configured: boolean;
        provider: string;
        model: string;
        rateLimits: { perMinute: number; perDay: number };
        supportedTasks: AiTaskType[];
      };
    }>('/api/v1/ai/status'),
  health: () =>
    apiClient.get<{
      health: {
        healthy: boolean;
        configured: boolean;
        model: string;
        latencyMs: number;
        sampleResponse: string;
      };
    }>('/api/v1/ai/health'),
  usage: () =>
    apiClient.get<{
      usage: {
        requestsLastMinute: number;
        requestsLast24Hours: number;
        limitPerMinute: number;
        limitPerDay: number;
        remainingToday: number;
      };
    }>('/api/v1/ai/usage'),
  generateProposal: <T = Record<string, unknown>>(payload: {
    task: AiTaskType;
    projectId?: number | null;
    studio?: string;
    prompt: string;
    language?: Language;
    parameters?: Record<string, unknown>;
  }) =>
    apiClient.post<AiProposalResponse<T>>('/api/v1/ai/generate', payload, {
      timeoutMs: 35000,
    }),
  listInteractions: (projectId?: number) => {
    const suffix = projectId ? `?projectId=${projectId}` : '';
    return apiClient.get<{ interactions: Record<string, unknown>[] }>(
      `/api/v1/ai/interactions${suffix}`,
    );
  },
};

export interface MethodologyRecord {
  id: number;
  projectId: number;
  selectedMethods: string[];
  objectiveFocus: string;
  learnerLevel: string;
  contentNature: string;
  contextConstraints: string;
  rationale: string;
  updatedAt: string;
}

export const methodologyApi = {
  get: (projectId: number) =>
    apiClient.get<{ methodology: MethodologyRecord | null }>(
      `/api/v1/projects/${projectId}/methodology`,
    ),
  save: (
    projectId: number,
    payload: Partial<
      Pick<
        MethodologyRecord,
        | 'selectedMethods'
        | 'objectiveFocus'
        | 'learnerLevel'
        | 'contentNature'
        | 'contextConstraints'
        | 'rationale'
      >
    >,
  ) =>
    apiClient.put<{ methodology: MethodologyRecord }>(
      `/api/v1/projects/${projectId}/methodology`,
      payload,
    ),
};

export type EngineValidationStatus = 'unvalidated' | 'needs_review' | 'validated';
export type BloomLevel =
  | 'remember'
  | 'understand'
  | 'apply'
  | 'analyze'
  | 'evaluate'
  | 'create'
  | 'undetermined';

export interface ConceptAnalysisPayload {
  learningProblem?: string;
  intendedTransformation?: string;
  subject?: string;
  targetLearners?: string;
  learningContext?: string;
  deliveryConstraints?: string;
  evidenceOrTriggers?: string;
  scopeBoundaries?: string;
}

export interface ConceptEvaluationResult {
  completenessScore: number;
  status: 'unvalidated' | 'needs_review' | 'ready';
  fieldResults: Array<{
    field: string;
    present: boolean;
    quality: 'missing' | 'brief' | 'strong';
    note: string;
  }>;
  missingFields: string[];
  weakFields: string[];
  strengths: string[];
  recommendations: string[];
}

export interface NeedsAnalysisEnginePayload {
  learnerProfile?: string;
  priorKnowledge?: string;
  learningGaps?: string;
  requiredCompetencies?: string;
  learningContext?: string;
  constraints?: string;
  availableResources?: string;
}

export interface NeedsEvaluationResult {
  completenessScore: number;
  status: 'unvalidated' | 'needs_review' | 'ready';
  gapCompetencyAligned: boolean;
  missingFields: string[];
  weakFields: string[];
  recommendations: string[];
}

export interface BloomValidationResult {
  isMeasurable: boolean;
  measurabilityScore: number;
  bloomLevel: BloomLevel;
  domain: 'cognitive' | 'affective' | 'psychomotor';
  hasVagueVerb: boolean;
  vagueVerbDetected: string | null;
  suggestedReplacements: string[];
  components: {
    observableAction: boolean;
    learningDomain: boolean;
    expectedPerformance: boolean;
    conditions: boolean;
    successCriteria: boolean;
  };
  issues: string[];
}

export interface EngineFindingItem {
  id: string;
  severity: 'high' | 'medium' | 'low';
  category: string;
  message: string;
  recommendation: string;
}

export interface ArchitectureAuditResult {
  structureScore: number;
  status: EngineValidationStatus;
  stats: {
    moduleCount: number;
    sessionCount: number;
    contentItemCount: number;
    totalSessionMinutes: number;
    targetMinutes: number | null;
  };
  findings: EngineFindingItem[];
}

export interface FrameworkRecommendationResult {
  parametersUsed: {
    objectiveFocus: string;
    learnerLevel: string;
    contentNature: string;
    deliveryFormat: string;
    objectiveCount: number;
  };
  selectedFrameworks: Array<{
    id: string;
    name: string;
    fitScore: number;
    summary: string;
    reasons: string[];
    recommendedMethodIds: string[];
  }>;
  notAppliedFrameworks: Array<{
    id: string;
    name: string;
    fitScore: number;
    whyExcluded: string;
  }>;
  recommendedMethodIds: string[];
  selectivePolicyNote: string;
}

export interface AlignmentCheckResponse {
  projectId: number;
  alignmentScore: number;
  validationStatus: EngineValidationStatus;
  checks: Array<{
    key: string;
    label: string;
    passed: boolean;
    score: number;
    detail: string;
  }>;
  findings: EngineFindingItem[];
  recommendations: Array<{ area: string; action: string }>;
  counts: {
    objectives: number;
    modules: number;
    sessions: number;
    contents: number;
    activities: number;
    assessments: number;
  };
  checkedAt: string;
  savedReportId: string | null;
}

export const designEngineApi = {
  evaluateConcept: (projectId: number, payload: ConceptAnalysisPayload) =>
    apiClient.post<{ evaluation: ConceptEvaluationResult }>(
      `/api/v1/design-engine/projects/${projectId}/concept-analysis/evaluate`,
      payload,
    ),
  saveConcept: (projectId: number, payload: ConceptAnalysisPayload) =>
    apiClient.put<{ project: ProjectRecord; evaluation: ConceptEvaluationResult }>(
      `/api/v1/design-engine/projects/${projectId}/concept-analysis`,
      payload,
    ),
  evaluateNeeds: (projectId: number, payload: NeedsAnalysisEnginePayload) =>
    apiClient.post<{ evaluation: NeedsEvaluationResult }>(
      `/api/v1/design-engine/projects/${projectId}/needs-analysis/evaluate`,
      payload,
    ),
  saveNeeds: (projectId: number, payload: NeedsAnalysisEnginePayload) =>
    apiClient.put<{
      needsAnalysis: NeedsAnalysisRecord;
      requiredCompetencies: string;
      evaluation: NeedsEvaluationResult;
    }>(`/api/v1/design-engine/projects/${projectId}/needs-analysis`, payload),
  validateObjective: (payload: {
    actionVerb: string;
    expectedPerformance: string;
    domain?: 'cognitive' | 'affective' | 'psychomotor';
    conditions?: string;
    criteriaForSuccess?: string;
    language?: Language;
  }) =>
    apiClient.post<{ validation: BloomValidationResult }>(
      '/api/v1/design-engine/objectives/validate',
      payload,
    ),
  auditObjectives: (projectId: number) =>
    apiClient.get<{
      audit: {
        totalObjectives: number;
        measurableCount: number;
        vagueCount: number;
        averageMeasurabilityScore: number;
        bloomDistribution: Record<string, number>;
        status: EngineValidationStatus;
        audits: Array<{
          objectiveId: number;
          actionVerb: string;
          statement: string;
          validation: BloomValidationResult;
        }>;
      };
    }>(`/api/v1/design-engine/projects/${projectId}/objectives/audit`),
  auditArchitecture: (projectId: number) =>
    apiClient.get<{ audit: ArchitectureAuditResult }>(
      `/api/v1/design-engine/projects/${projectId}/architecture/audit`,
    ),
  recommendMethodology: (
    projectId: number,
    payload: {
      objectiveFocus?: 'foundation' | 'application' | 'synthesis';
      learnerLevel?: 'novice' | 'intermediate' | 'advanced';
      contentNature?: 'conceptual' | 'procedural' | 'applied';
      deliveryFormat?: BackendDeliveryFormat;
      contextConstraints?: string;
    },
  ) =>
    apiClient.post<{ recommendation: FrameworkRecommendationResult }>(
      `/api/v1/design-engine/projects/${projectId}/methodology/recommend`,
      payload,
    ),
  checkAlignment: (projectId: number, saveReport = false) =>
    saveReport
      ? apiClient.post<{ alignment: AlignmentCheckResponse }>(
          `/api/v1/design-engine/projects/${projectId}/alignment/check`,
          { saveReport: true },
        )
      : apiClient.get<{ alignment: AlignmentCheckResponse }>(
          `/api/v1/design-engine/projects/${projectId}/alignment/check`,
        ),
};

export type LearningResourceType =
  | 'lesson-plan'
  | 'teaching-notes'
  | 'learner-workbook'
  | 'course-outline'
  | 'presentation-slides'
  | 'worksheet'
  | 'classroom-activity'
  | 'practical-exercise'
  | 'case-study'
  | 'problem-solving-task'
  | 'quiz'
  | 'examination'
  | 'assessment-rubric'
  | 'trainer-guide'
  | 'student-handout';

export interface GeneratedResourceData {
  title: string;
  summary: string;
  pedagogicalApproach: string;
  alignedObjectives: string[];
  sections: Array<{
    heading: string;
    body: string;
    practicalExample?: string;
  }>;
  referencesCited: string[];
  generatedSuggestionsNote: string;
  factualityCheckNote: string;
  markdownContent: string;
}

export interface ResourceGenerationProposal {
  status: 'proposal';
  requiresUserConfirmation: true;
  interactionId: string;
  requestId: number;
  model: string;
  latencyMs: number;
  resource: GeneratedResourceData;
  usage: {
    requestsLastMinute: number;
    requestsLast24Hours: number;
    limitPerMinute: number;
    limitPerDay: number;
    remainingToday: number;
  };
}

export interface ResourceHistoryEntry {
  historyId: number;
  resourceVersion: number;
  title: string;
  status: string;
  changeNote: string;
  filePath: string;
  content: string;
  savedAt: string;
}

export const resourceStudioApi = {
  generate: (
    projectId: number,
    payload: {
      resourceType: LearningResourceType;
      title?: string;
      targetAudience?: string;
      educationLevel?: string;
      language: Language;
      difficulty: 'introductory' | 'standard' | 'challenging' | 'advanced';
      length: 'concise' | 'standard' | 'comprehensive';
      tone: 'academic' | 'practical' | 'supportive' | 'formal' | 'concise';
      learningObjectiveId?: number | null;
      sessionId?: string | null;
      formattingPreferences?: string;
      references?: string;
      additionalInstructions?: string;
    },
  ) =>
    apiClient.post<{ proposal: ResourceGenerationProposal }>(
      `/api/v1/resource-studio/projects/${projectId}/generate`,
      payload,
      { timeoutMs: 60000 },
    ),
  accept: (
    projectId: number,
    payload: {
      resourceType: LearningResourceType;
      title: string;
      targetAudience?: string;
      language: Language;
      instructions?: string;
      content: string;
      status?: 'draft' | 'in-review' | 'approved';
      changeNote?: string;
    },
  ) =>
    apiClient.post<{ resource: ResourceRecord }>(
      `/api/v1/resource-studio/projects/${projectId}/resources/accept`,
      payload,
    ),
  saveRevision: (
    projectId: number,
    resourceId: number,
    payload: {
      title?: string;
      targetAudience?: string;
      language?: Language;
      instructions?: string;
      content: string;
      status?: 'draft' | 'in-review' | 'approved' | 'archived';
      changeNote?: string;
    },
  ) =>
    apiClient.post<{ resource: ResourceRecord }>(
      `/api/v1/resource-studio/projects/${projectId}/resources/${resourceId}/revisions`,
      payload,
    ),
  listHistory: (projectId: number, resourceId: number) =>
    apiClient.get<{ history: ResourceHistoryEntry[] }>(
      `/api/v1/resource-studio/projects/${projectId}/resources/${resourceId}/history`,
    ),
  restoreVersion: (projectId: number, resourceId: number, versionNumber: number) =>
    apiClient.post<{ resource: ResourceRecord }>(
      `/api/v1/resource-studio/projects/${projectId}/resources/${resourceId}/restore/${versionNumber}`,
    ),
  exportFile: (projectId: number, resourceId: number, format: 'md' | 'txt' | 'json') =>
    apiDownload(
      `/api/v1/resource-studio/projects/${projectId}/resources/${resourceId}/export?format=${format}`,
      `wismu-resource-${resourceId}.${format}`,
    ),
};

export type QaStatus =
  | 'Satisfactory'
  | 'Needs Improvement'
  | 'Missing Information'
  | 'Not Applicable';

export interface QaDimensionItem {
  id: string;
  dimension: string;
  status: QaStatus;
  finding: string;
  explanation: string;
  evidence: string;
  recommendedImprovement: string;
  priority: 'high' | 'medium' | 'low';
  points: number | null;
}

export interface QaAnalysisReport {
  projectId: number;
  projectTitle: string;
  generatedAt: string;
  disclaimer: string;
  scoreCalculation: {
    score: number;
    formula: string;
    scoringScale: {
      Satisfactory: number;
      'Needs Improvement': number;
      'Missing Information': number;
      'Not Applicable': string;
    };
    counts: {
      satisfactory: number;
      needsImprovement: number;
      missingInformation: number;
      notApplicable: number;
      applicable: number;
      total: number;
    };
    totalPointsEarned: number;
    maxPossiblePoints: number;
  };
  dimensions: QaDimensionItem[];
  alignmentGaps: {
    objectivesWithoutContent: Array<{ id: number; actionVerb: string; statement: string }>;
    objectivesWithoutActivities: Array<{ id: number; actionVerb: string; statement: string }>;
    objectivesWithoutAssessments: Array<{ id: number; actionVerb: string; statement: string }>;
  };
  pendingDependencies: number;
  savedReportId: string | null;
}

export interface QaDependencyAlert {
  id: number;
  projectId: number;
  title: string;
  targetArea: string;
  priority: string;
  status: string;
  observation: string;
  reflection: string;
  decision: string;
  createdAt: string;
}

export const qaApi = {
  analyze: (projectId: number) =>
    apiClient.get<{ report: QaAnalysisReport }>(`/api/v1/qa/projects/${projectId}/analyze`),
  saveReport: (projectId: number) =>
    apiClient.post<{ report: QaAnalysisReport }>(`/api/v1/qa/projects/${projectId}/reports`),
  listReports: (projectId: number) =>
    apiClient.get<{ reports: QualityReportRecord[] }>(`/api/v1/qa/projects/${projectId}/reports`),
  exportReport: (projectId: number, reportId: string, format: 'md' | 'txt' | 'json') =>
    apiDownload(
      `/api/v1/qa/projects/${projectId}/reports/${reportId}/export?format=${format}`,
      `wismu-qa-report-${projectId}.${format}`,
    ),
  listDependencies: (projectId: number) =>
    apiClient.get<{ dependencies: QaDependencyAlert[] }>(
      `/api/v1/qa/projects/${projectId}/dependencies`,
    ),
  resolveDependency: (
    projectId: number,
    entryId: number,
    payload: { status: 'completed' | 'in-progress' | 'dismissed'; decision?: string },
  ) =>
    apiClient.post<{ dependency: QaDependencyAlert }>(
      `/api/v1/qa/projects/${projectId}/dependencies/${entryId}/resolve`,
      payload,
    ),
};

export type DocumentExportFormat = 'pdf' | 'docx';

export interface DocumentExportOptions {
  language?: Language;
  orientation?: 'portrait' | 'landscape';
}

function buildDocumentExportQuery(
  format: DocumentExportFormat,
  options?: DocumentExportOptions,
): string {
  const params = new URLSearchParams({ format });
  if (options?.language) {
    params.set('language', options.language);
  }
  if (options?.orientation) {
    params.set('orientation', options.orientation);
  }
  return params.toString();
}

export const documentsApi = {
  exportBlueprint: (
    projectId: number,
    format: DocumentExportFormat,
    options?: DocumentExportOptions,
  ) =>
    apiDownload(
      `/api/v1/exports/projects/${projectId}/blueprint?${buildDocumentExportQuery(format, options)}`,
      `wismu-blueprint-${projectId}.${format}`,
    ),
  exportResource: (
    projectId: number,
    resourceId: number,
    format: DocumentExportFormat,
    options?: DocumentExportOptions,
  ) =>
    apiDownload(
      `/api/v1/exports/projects/${projectId}/resources/${resourceId}?${buildDocumentExportQuery(format, options)}`,
      `wismu-resource-${resourceId}.${format}`,
    ),
  exportQualityReport: (
    projectId: number,
    reportId: string,
    format: DocumentExportFormat,
    options?: DocumentExportOptions,
  ) =>
    apiDownload(
      `/api/v1/exports/projects/${projectId}/quality-reports/${encodeURIComponent(reportId)}?${buildDocumentExportQuery(format, options)}`,
      `wismu-qa-report-${projectId}.${format}`,
    ),
};

export interface FileRecord {
  id: number;
  ownerId: number;
  projectId: number | null;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storageKey: string;
  storageProvider: string;
  visibility: string;
  createdAt: string;
}

export interface StorageStatusResponse {
  mode?: 'local' | 'gcs';
  configured: boolean;
  provider: 'gcs' | 'local-storage';
  ready?: boolean;
  readinessState?:
    | 'ready'
    | 'unconfigured'
    | 'auth-unavailable'
    | 'access-denied'
    | 'bucket-not-found'
    | 'unavailable';
  message?: string;
  maxFileSizeBytes: number;
  allowedMimeTypes: string[];
}

export const filesApi = {
  status: () => apiClient.get<{ storage: StorageStatusResponse }>('/api/v1/files/status'),
  list: (params?: { projectId?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.projectId !== undefined) qs.set('projectId', String(params.projectId));
    if (params?.limit !== undefined) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiClient.get<{ files: FileRecord[] }>(`/api/v1/files${suffix}`);
  },
  upload: (
    file: File,
    options?: { projectId?: number | null; visibility?: 'private' | 'project' },
  ) => {
    const form = new FormData();
    form.append('file', file);
    if (options?.projectId !== undefined && options.projectId !== null) {
      form.append('projectId', String(options.projectId));
    }
    if (options?.visibility) {
      form.append('visibility', options.visibility);
    }
    return apiClient.post<{ file: FileRecord }>('/api/v1/files/upload', form, {
      timeoutMs: 60000,
    });
  },
  download: (id: number, fallbackFilename: string) =>
    apiDownload(`/api/v1/files/${id}/download`, fallbackFilename),
  getSignedUrl: (id: number) =>
    apiClient.get<{
      url: string;
      provider: 'gcs' | 'stream';
      expiresInSeconds: number | null;
      signingStatus?:
        | 'signed'
        | 'stream-fallback-no-signing-creds'
        | 'stream-local'
        | 'stream-unavailable';
    }>(`/api/v1/files/${id}/signed-url`),
  remove: (id: number) => apiClient.delete<void>(`/api/v1/files/${id}`),
};

