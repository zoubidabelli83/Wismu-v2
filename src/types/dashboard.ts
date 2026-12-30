import type { RouteId, SidebarRouteId } from './navigation.ts';

export type ProjectStatus = 'draft' | 'active' | 'review' | 'completed' | 'archived';

export type StageCompletionState = 'not_started' | 'in_progress' | 'complete';

export type LearningDesignStageId =
  | 'concept'
  | 'needs_analysis'
  | 'learning_objectives'
  | 'course_architecture'
  | 'methodology'
  | 'content'
  | 'activities'
  | 'assessment'
  | 'quality_review';

export interface LearningDesignStageConfig {
  id: LearningDesignStageId;
  index: string;
  route: SidebarRouteId;
}

export interface QuickAccessItemConfig {
  id: Exclude<SidebarRouteId, 'overview' | 'projects' | 'settings'>;
  route: RouteId;
}

/**
 * Backend-ready summary counters.
 * Values are `null` when backend persistence is not yet connected so the UI
 * never fabricates placeholder statistics.
 */
export interface DashboardSummaryMetrics {
  totalProjects: number | null;
  activeProjects: number | null;
  completedProjects: number | null;
  resourcesCreated: number | null;
}

export interface LearningProjectSummary {
  id: string;
  title: string;
  discipline: string;
  targetAudience: string;
  status: ProjectStatus;
  updatedAt: string;
  progressPercent: number;
  stageStates?: Partial<Record<LearningDesignStageId, StageCompletionState>>;
}

export interface DashboardDataState {
  isAuthenticated: boolean;
  userDisplayName: string | null;
  isConnected: boolean;
  loading: boolean;
  error: string | null;
  metrics: DashboardSummaryMetrics;
  recentProjects: LearningProjectSummary[];
}
