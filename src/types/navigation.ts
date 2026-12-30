export type Language = 'en' | 'fr' | 'ar';

export type ThemePreference = 'light' | 'dark' | 'system';

export type ResolvedTheme = 'light' | 'dark';

export type PillarId = 'workspace' | 'structure' | 'creation' | 'development' | 'system';

export type RouteId =
  | 'landing'
  | 'overview'
  | 'projects'
  | 'concept'
  | 'needs-analysis'
  | 'objectives'
  | 'architect'
  | 'methodology'
  | 'content'
  | 'activity'
  | 'assessment'
  | 'resources'
  | 'quality'
  | 'feedback'
  | 'improvement'
  | 'presence'
  | 'library'
  | 'settings'
  | 'design-system'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'auth-error';

export type SidebarRouteId = Exclude<
  RouteId,
  | 'landing'
  | 'design-system'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'auth-error'
>;

export type WorkspaceRouteId = SidebarRouteId | 'design-system';

export interface NotificationItem {
  id: string;
  titleKey: string;
  bodyKey: string;
  timestamp: string;
  category: 'system' | 'roadmap';
  read: boolean;
}
