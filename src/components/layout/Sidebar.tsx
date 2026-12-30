import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { SIDEBAR_GROUPS } from '../../data/studios.ts';
import type { RouteId, SidebarRouteId } from '../../types/navigation.ts';
import { BrandMark } from '../ui/BrandMark.tsx';
import { ROUTE_ICONS } from './navIcons.ts';

interface SidebarProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_LABEL_MAP: Record<SidebarRouteId, keyof ReturnType<typeof usePreferences>['t']['nav']> = {
  overview: 'overview',
  projects: 'projects',
  concept: 'concept',
  'needs-analysis': 'needs-analysis',
  objectives: 'objectives',
  architect: 'architect',
  methodology: 'methodology',
  content: 'content',
  activity: 'activity',
  assessment: 'assessment',
  resources: 'resources',
  quality: 'quality',
  feedback: 'feedback',
  improvement: 'improvement',
  presence: 'presence',
  library: 'library',
  settings: 'settings',
};

function SidebarContent({
  activeRoute,
  onNavigate,
  collapsed,
  onToggleCollapse,
  onCloseMobile,
  isMobile,
}: {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
  isMobile: boolean;
}) {
  const { t, dir } = usePreferences();

  const handleSelect = (id: RouteId) => {
    onNavigate(id);
    if (isMobile && onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <div className="flex h-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-primary)]">
      {/* Brand header */}
      <div
        className={`flex h-16 items-center border-b border-[var(--border-subtle)] shrink-0 ${
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="inline-flex items-center rounded-[var(--radius-sm)] focus-visible:outline-offset-4 cursor-pointer"
          aria-label="WISMU"
        >
          <BrandMark compact={collapsed && !isMobile} />
        </button>

        {isMobile && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t.sidebar.closeMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation groups */}
      <nav
        aria-label={t.brand.name}
        className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-5"
      >
        {SIDEBAR_GROUPS.map((group, groupIndex) => (
          <div key={group.pillar}>
            {!collapsed || isMobile ? (
              <div className="px-2.5 mb-1.5 text-[11px] font-semibold tracking-[0.04em] text-[var(--text-muted)]">
                {t.sidebar.groups[group.pillar]}
              </div>
            ) : (
              groupIndex > 0 && (
                <div
                  role="separator"
                  className="mx-2 my-3 h-px bg-[var(--border-subtle)]"
                />
              )
            )}

            <ul className="space-y-0.5">
              {group.items.map((itemId) => {
                const Icon = ROUTE_ICONS[itemId];
                const isActive = activeRoute === itemId;
                const label = t.nav[NAV_LABEL_MAP[itemId]];

                const buttonEl = (
                  <button
                    type="button"
                    onClick={() => handleSelect(itemId)}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={collapsed && !isMobile ? label : undefined}
                    title={collapsed && !isMobile ? label : undefined}
                    className={`group flex w-full items-center rounded-[var(--radius-md)] transition-colors duration-150 cursor-pointer ${
                      collapsed && !isMobile
                        ? 'justify-center h-10 w-10 mx-auto px-0'
                        : 'gap-2.5 px-2.5 py-2 text-start'
                    } ${
                      isActive
                        ? 'bg-[var(--wismu-navy-50)] text-[var(--wismu-navy-900)] font-semibold dark:bg-[var(--wismu-navy-800)]/75 dark:text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] font-medium'
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        isActive
                          ? 'text-[var(--brand-secondary)]'
                          : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                      }`}
                      aria-hidden="true"
                    />
                    {(!collapsed || isMobile) && (
                      <span className="truncate text-[13.5px] leading-snug">{label}</span>
                    )}
                  </button>
                );

                return <li key={itemId}>{buttonEl}</li>;
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Desktop collapse toggle footer */}
      {!isMobile && (
        <div className="border-t border-[var(--border-subtle)] p-3 shrink-0">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? t.sidebar.expand : t.sidebar.collapse}
            className={`flex w-full items-center rounded-[var(--radius-md)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer ${
              collapsed ? 'justify-center h-9 w-9 mx-auto px-0' : 'gap-2 px-2.5 py-2'
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen
                className={`h-4 w-4 shrink-0 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
            ) : (
              <>
                <PanelLeftClose
                  className={`h-4 w-4 shrink-0 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
                <span className="truncate">{t.sidebar.collapse}</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export function Sidebar({ activeRoute, onNavigate, mobileOpen, onCloseMobile }: SidebarProps) {
  const { sidebarCollapsed, toggleSidebarCollapsed, dir, t } = usePreferences();

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 border-e border-[var(--border-subtle)] sticky top-0 h-screen z-30 transition-[width] duration-200 ease-[var(--ease-wismu)] ${
          sidebarCollapsed ? 'lg:w-[68px]' : 'lg:w-[260px]'
        }`}
      >
        <SidebarContent
          activeRoute={activeRoute}
          onNavigate={onNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapsed}
          isMobile={false}
        />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={t.brand.name}
        >
          <div
            className="fixed inset-0 bg-[#07101f]/55 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className={`relative z-10 flex w-[280px] max-w-[85vw] h-full border-e border-[var(--border-default)] shadow-[var(--shadow-lg)] ${
              dir === 'rtl' ? 'ms-auto' : 'me-auto'
            }`}
          >
            <SidebarContent
              activeRoute={activeRoute}
              onNavigate={onNavigate}
              collapsed={false}
              onToggleCollapse={toggleSidebarCollapsed}
              onCloseMobile={onCloseMobile}
              isMobile={true}
            />
          </aside>
        </div>
      )}
    </>
  );
}
