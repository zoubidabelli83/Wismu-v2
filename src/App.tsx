import { useEffect, useRef, type ReactNode } from 'react';
import { AppShell } from './components/layout/AppShell.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext.tsx';
import { useHashRouter } from './hooks/useHashRouter.ts';
import { AuthErrorPage } from './pages/auth/AuthErrorPage.tsx';
import { CreateAccountPage } from './pages/auth/CreateAccountPage.tsx';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage.tsx';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage.tsx';
import { SignInPage } from './pages/auth/SignInPage.tsx';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage.tsx';
import { DesignSystemPage } from './pages/DesignSystemPage.tsx';
import { KnowledgeLibraryPage } from './pages/KnowledgeLibraryPage.tsx';
import { LandingPage } from './pages/LandingPage.tsx';
import { OverviewPage } from './pages/OverviewPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { PublicInfoPage } from './pages/PublicInfoPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { ActivityStudioPage } from './pages/studios/creation/ActivityStudioPage.tsx';
import { AssessmentStudioPage } from './pages/studios/creation/AssessmentStudioPage.tsx';
import { ContentStudioPage } from './pages/studios/creation/ContentStudioPage.tsx';
import { ResourceStudioPage } from './pages/studios/creation/ResourceStudioPage.tsx';
import { FeedbackReflectionStudioPage } from './pages/studios/development/FeedbackReflectionStudioPage.tsx';
import { LearningImprovementStudioPage } from './pages/studios/development/LearningImprovementStudioPage.tsx';
import { PresenceStudioPage } from './pages/studios/development/PresenceStudioPage.tsx';
import { QualityStudioPage } from './pages/studios/development/QualityStudioPage.tsx';
import { ConceptStudioPage } from './pages/studios/structure/ConceptStudioPage.tsx';
import { LearningArchitectStudioPage } from './pages/studios/structure/LearningArchitectStudioPage.tsx';
import { LearningObjectivesStudioPage } from './pages/studios/structure/LearningObjectivesStudioPage.tsx';
import { MethodologyStudioPage } from './pages/studios/structure/MethodologyStudioPage.tsx';
import { NeedsAnalysisStudioPage } from './pages/studios/structure/NeedsAnalysisStudioPage.tsx';
import { StudioModulePage } from './pages/StudioModulePage.tsx';
import type { RouteId, WorkspaceRouteId } from './types/navigation.ts';

const WORKSPACE_ROUTE_SET = new Set<RouteId>([
  'overview',
  'projects',
  'concept',
  'needs-analysis',
  'objectives',
  'architect',
  'methodology',
  'content',
  'activity',
  'assessment',
  'resources',
  'quality',
  'feedback',
  'improvement',
  'presence',
  'library',
  'settings',
  'design-system',
]);

function resolveSafeNextRoute(raw: string | null): RouteId {
  if (raw && WORKSPACE_ROUTE_SET.has(raw as RouteId)) {
    return raw as RouteId;
  }
  return 'overview';
}

function ProtectedRoute({
  targetRoute,
  onNavigate,
  children,
}: {
  targetRoute: WorkspaceRouteId;
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
  children: ReactNode;
}) {
  const { authLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      onNavigate('login', { next: targetRoute });
    }
  }, [authLoading, isAuthenticated, targetRoute, onNavigate]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--brand-secondary)] animate-spin" />
          <p className="text-xs font-medium tracking-wide">WISMU</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function WismuRouterView() {
  const { route, params, navigate } = useHashRouter();
  const safeNextRoute = resolveSafeNextRoute(params.get('next'));

  if (route === 'landing') {
    return <LandingPage onNavigate={navigate} />;
  }

  if (route === 'contact' || route === 'privacy' || route === 'terms') {
    return <PublicInfoPage page={route} onNavigate={navigate} />;
  }

  if (route === 'login') {
    return <SignInPage onNavigate={navigate} nextRoute={safeNextRoute} />;
  }

  if (route === 'register') {
    return <CreateAccountPage onNavigate={navigate} />;
  }

  if (route === 'forgot-password') {
    return <ForgotPasswordPage onNavigate={navigate} />;
  }

  if (route === 'reset-password') {
    return <ResetPasswordPage onNavigate={navigate} params={params} />;
  }

  if (route === 'verify-email') {
    return <VerifyEmailPage onNavigate={navigate} />;
  }

  if (route === 'auth-error') {
    return <AuthErrorPage onNavigate={navigate} params={params} />;
  }

  const renderWorkspacePage = () => {
    switch (route) {
      case 'overview':
        return <OverviewPage onNavigate={navigate} />;
      case 'projects':
        return <ProjectsPage params={params} />;
      case 'concept':
        return <ConceptStudioPage onNavigate={navigate} />;
      case 'needs-analysis':
        return <NeedsAnalysisStudioPage onNavigate={navigate} />;
      case 'objectives':
        return <LearningObjectivesStudioPage onNavigate={navigate} />;
      case 'architect':
        return <LearningArchitectStudioPage onNavigate={navigate} />;
      case 'methodology':
        return <MethodologyStudioPage onNavigate={navigate} />;
      case 'content':
        return <ContentStudioPage onNavigate={navigate} />;
      case 'activity':
        return <ActivityStudioPage onNavigate={navigate} />;
      case 'assessment':
        return <AssessmentStudioPage onNavigate={navigate} />;
      case 'resources':
        return <ResourceStudioPage onNavigate={navigate} />;
      case 'quality':
        return <QualityStudioPage onNavigate={navigate} />;
      case 'feedback':
        return <FeedbackReflectionStudioPage onNavigate={navigate} />;
      case 'improvement':
        return <LearningImprovementStudioPage onNavigate={navigate} />;
      case 'presence':
        return <PresenceStudioPage onNavigate={navigate} />;
      case 'library':
        return <KnowledgeLibraryPage onNavigate={navigate} />;
      case 'settings':
        return <SettingsPage onNavigate={navigate} />;
      case 'design-system':
        return <DesignSystemPage onNavigate={navigate} />;
      default:
        return <StudioModulePage studioId={route} onNavigate={navigate} />;
    }
  };

  return (
    <ProtectedRoute targetRoute={route} onNavigate={navigate}>
      <AppShell activeRoute={route} onNavigate={navigate}>
        {renderWorkspacePage()}
      </AppShell>
    </ProtectedRoute>
  );
}

function PreferencesSyncBridge({ children }: { children: ReactNode }) {
  const { isAuthenticated, preferences, syncPreferences } = useAuth();
  const { language, themePreference, applyExternalPreferences } = usePreferences();
  const { route } = useHashRouter();
  const hydratedRef = useRef(false);
  const lastSyncedRef = useRef<string>('');

  useEffect(() => {
    if (!isAuthenticated) {
      hydratedRef.current = false;
      lastSyncedRef.current = '';
      return;
    }
    if (preferences && !hydratedRef.current) {
      hydratedRef.current = true;
      lastSyncedRef.current = `${preferences.language}:${preferences.theme}`;
      applyExternalPreferences({
        language: preferences.language,
        theme: preferences.theme,
      });
    }
  }, [isAuthenticated, preferences, applyExternalPreferences]);

  useEffect(() => {
    if (!isAuthenticated || !hydratedRef.current) return;
    const key = `${language}:${themePreference}`;
    if (key === lastSyncedRef.current) return;
    lastSyncedRef.current = key;
    // SettingsPage awaits syncPreferences directly and surfaces failures honestly.
    if (route === 'settings') return;
    void syncPreferences({ language, theme: themePreference }).catch(() => undefined);
  }, [isAuthenticated, language, themePreference, route, syncPreferences]);

  return <>{children}</>;
}

export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <PreferencesSyncBridge>
          <WismuRouterView />
        </PreferencesSyncBridge>
      </AuthProvider>
    </PreferencesProvider>
  );
}
