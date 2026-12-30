import type {
  DashboardDataState,
  LearningDesignStageConfig,
  QuickAccessItemConfig,
} from '../types/dashboard.ts';

export const LEARNING_DESIGN_STAGES: readonly LearningDesignStageConfig[] = [
  { id: 'concept', index: '01', route: 'concept' },
  { id: 'needs_analysis', index: '02', route: 'concept' },
  { id: 'learning_objectives', index: '03', route: 'architect' },
  { id: 'course_architecture', index: '04', route: 'architect' },
  { id: 'methodology', index: '05', route: 'methodology' },
  { id: 'content', index: '06', route: 'content' },
  { id: 'activities', index: '07', route: 'activity' },
  { id: 'assessment', index: '08', route: 'assessment' },
  { id: 'quality_review', index: '09', route: 'quality' },
] as const;

export const QUICK_ACCESS_STUDIOS: readonly QuickAccessItemConfig[] = [
  { id: 'concept', route: 'concept' },
  { id: 'architect', route: 'architect' },
  { id: 'content', route: 'content' },
  { id: 'assessment', route: 'assessment' },
  { id: 'resources', route: 'resources' },
  { id: 'presence', route: 'presence' },
] as const;

/**
 * Honest initial state prior to Firebase Authentication and PostgreSQL integration.
 * No fake user, no invented counts, no simulated projects.
 */
export const INITIAL_DASHBOARD_STATE: DashboardDataState = {
  isAuthenticated: false,
  userDisplayName: null,
  isConnected: false,
  loading: false,
  error: null,
  metrics: {
    totalProjects: null,
    activeProjects: null,
    completedProjects: null,
    resourcesCreated: null,
  },
  recentProjects: [],
};
