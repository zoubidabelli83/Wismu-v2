import { useState, type ReactNode } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import type { RouteId, WorkspaceRouteId } from '../../types/navigation.ts';
import { Sidebar } from './Sidebar.tsx';
import { TopBar } from './TopBar.tsx';

interface AppShellProps {
  activeRoute: WorkspaceRouteId;
  onNavigate: (route: RouteId) => void;
  children: ReactNode;
}

export function AppShell({ activeRoute, onNavigate, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = usePreferences();

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#wismu-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:rounded-[var(--radius-md)] focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--brand-primary-fg)] focus:shadow-[var(--shadow-md)]"
      >
        {t.common.skipToContent}
      </a>

      <Sidebar
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <TopBar
          activeRoute={activeRoute}
          onNavigate={onNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main
          id="wismu-main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 focus:outline-none"
        >
          {children}
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-semibold text-[var(--text-secondary)]">{t.brand.name}</span>
              <span aria-hidden="true">·</span>
              <span>{t.brand.tagline}</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('landing')}
                className="hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.brand.name}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('design-system')}
                className="hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.nav.designSystem}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.nav.settings}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
