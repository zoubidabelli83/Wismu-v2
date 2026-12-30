import {
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  Globe,
  LogIn,
  LogOut,
  Menu,
  Monitor,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Trash2,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS, SUPPORTED_LANGUAGES } from '../../i18n/index.ts';
import type {
  RouteId,
  ThemePreference,
  WorkspaceRouteId,
} from '../../types/navigation.ts';
import { Dropdown, DropdownItem, DropdownSeparator } from '../ui/Dropdown.tsx';

interface TopBarProps {
  activeRoute: WorkspaceRouteId;
  onNavigate: (route: RouteId) => void;
  onOpenMobileMenu: () => void;
}


export function TopBar({ activeRoute, onNavigate, onOpenMobileMenu }: TopBarProps) {
  const {
    t,
    language,
    setLanguage,
    themePreference,
    setThemePreference,
    resolvedTheme,
    notifications,
    unreadNotificationCount,
    markAllNotificationsRead,
    markNotificationRead,
    clearNotifications,
    restoreNotifications,
  } = usePreferences();

  const { firebaseUser, profile, isAuthenticated, signOutUser } = useAuth();
  const displayName = profile?.fullName || firebaseUser?.displayName || t.topbar.profile;
  const userEmail = profile?.email || firebaseUser?.email || '';
  const initial = displayName.trim().charAt(0).toUpperCase();

  const routeLabelKey = activeRoute === 'design-system' ? 'designSystem' : activeRoute;
  const currentTitle = t.nav[routeLabelKey];
  const at = AUTH_TRANSLATIONS[language];

  const themeIcon =
    themePreference === 'system' ? (
      <Monitor className="h-4 w-4" aria-hidden="true" />
    ) : resolvedTheme === 'dark' ? (
      <Moon className="h-4 w-4" aria-hidden="true" />
    ) : (
      <Sun className="h-4 w-4" aria-hidden="true" />
    );

  const themeOptions: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
    { value: 'light', label: t.theme.light, icon: Sun },
    { value: 'dark', label: t.theme.dark, icon: Moon },
    { value: 'system', label: t.theme.system, icon: Monitor },
  ];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-md px-4 sm:px-6 lg:px-8">
      {/* Start: Mobile menu + Contextual title/breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.sidebar.openMenu}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer shrink-0"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 min-w-0 text-sm">
          {activeRoute !== 'overview' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="hidden sm:inline text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.brand.name}
              </button>
              <span className="hidden sm:inline text-[var(--border-strong)]" aria-hidden="true">
                /
              </span>
            </>
          )}
          <span className="font-semibold text-[var(--text-primary)] truncate">
            {activeRoute === 'overview' ? t.nav.overview : currentTitle}
          </span>
        </nav>
      </div>

      {/* End: Notifications, Language selector, Theme control, Profile menu */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Notification area */}
        <Dropdown
          align="end"
          widthClass="w-80 max-w-[calc(100vw-2rem)]"
          trigger={({ isOpen, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-label={t.topbar.notifications}
              aria-expanded={isOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="sr-only">
                  {unreadNotificationCount} {t.topbar.unreadCount}
                </span>
              )}
              {unreadNotificationCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-[var(--brand-accent)]"
                />
              )}
            </button>
          )}
        >
          {() => (
            <div className="py-1">
              <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[var(--border-subtle)]">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.topbar.notifications}
                </span>
                {notifications.length > 0 && (
                  <div className="flex items-center gap-2">
                    {unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
                      >
                        {t.topbar.markAllRead}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={clearNotifications}
                      aria-label={t.topbar.clearAll}
                      className="text-[var(--text-muted)] hover:text-[var(--status-error-fg)] p-0.5 rounded cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center space-y-3">
                  <p className="text-xs text-[var(--text-muted)]">{t.topbar.noNotifications}</p>
                  <button
                    type="button"
                    onClick={restoreNotifications}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.reset}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-subtle)] max-h-80 overflow-y-auto">
                  {notifications.map((item) => {
                    const title = t.notifications[item.titleKey as keyof typeof t.notifications];
                    const body = t.notifications[item.bodyKey as keyof typeof t.notifications];
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => markNotificationRead(item.id)}
                          className={`w-full px-3.5 py-3 text-start transition-colors hover:bg-[var(--bg-surface-subtle)] cursor-pointer ${
                            item.read ? 'opacity-75' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-[var(--text-primary)] leading-snug">
                              {title}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                            {body}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </Dropdown>

        {/* Language selector (EN / FR / AR) */}
        <Dropdown
          align="end"
          widthClass="w-44"
          trigger={({ isOpen, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-label={t.language.label}
              aria-expanded={isOpen}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-mono uppercase">{language}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70 hidden sm:inline" aria-hidden="true" />
            </button>
          )}
        >
          {({ close }) => (
            <div>
              {SUPPORTED_LANGUAGES.map((opt) => (
                <DropdownItem
                  key={opt.code}
                  active={language === opt.code}
                  onClick={() => {
                    setLanguage(opt.code);
                    close();
                  }}
                  icon={
                    language === opt.code ? (
                      <Check className="h-3.5 w-3.5 text-[var(--brand-secondary)]" aria-hidden="true" />
                    ) : (
                      <span
                        dir="ltr"
                        className="inline-block w-3.5 font-mono text-[10px] text-[var(--text-muted)]"
                      >
                        {opt.shortCode}
                      </span>
                    )
                  }
                >
                  <span dir={opt.dir} className="bidi-isolate">
                    {opt.nativeName}
                  </span>
                </DropdownItem>
              ))}
            </div>
          )}
        </Dropdown>

        {/* Theme preference control */}
        <Dropdown
          align="end"
          widthClass="w-44"
          trigger={({ isOpen, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-label={t.theme.label}
              aria-expanded={isOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {themeIcon}
            </button>
          )}
        >
          {({ close }) => (
            <div>
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = themePreference === opt.value;
                return (
                  <DropdownItem
                    key={opt.value}
                    active={isSelected}
                    icon={<Icon className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      setThemePreference(opt.value);
                      close();
                    }}
                  >
                    {opt.label}
                  </DropdownItem>
                );
              })}
            </div>
          )}
        </Dropdown>

        <div className="hidden sm:block h-5 w-px bg-[var(--border-subtle)] mx-1" aria-hidden="true" />

        {/* User profile menu */}
        <Dropdown
          align="end"
          widthClass="w-64"
          trigger={({ isOpen, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-label={t.topbar.profile}
              aria-expanded={isOpen}
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-md)] px-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--wismu-navy-900)] text-white dark:bg-[var(--wismu-navy-700)] text-xs font-semibold shrink-0">
                {isAuthenticated && initial ? initial : <User className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
              <span className="hidden md:inline text-xs font-medium whitespace-nowrap truncate max-w-[140px]">
                {isAuthenticated ? displayName : t.topbar.profile}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)] hidden md:inline" aria-hidden="true" />
            </button>
          )}
        >
          {({ close }) => (
            <div>
              <div className="px-3.5 py-2.5">
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {isAuthenticated ? displayName : t.topbar.profileTitle}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                  {isAuthenticated ? userEmail : t.topbar.profileSubtitle}
                </p>
              </div>
              <DropdownSeparator />
              {!isAuthenticated ? (
                <>
                  <DropdownItem
                    icon={<LogIn className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      onNavigate('login');
                      close();
                    }}
                  >
                    {at.signIn.submit}
                  </DropdownItem>
                  <DropdownItem
                    icon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      onNavigate('register');
                      close();
                    }}
                  >
                    {at.createAccount.submit}
                  </DropdownItem>
                  <DropdownSeparator />
                </>
              ) : null}
              <DropdownItem
                icon={<Settings className="h-4 w-4" aria-hidden="true" />}
                onClick={() => {
                  onNavigate('settings');
                  close();
                }}
              >
                {t.topbar.workspaceSettings}
              </DropdownItem>
              <DropdownItem
                icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
                onClick={() => {
                  onNavigate('design-system');
                  close();
                }}
              >
                {t.topbar.designSystem}
              </DropdownItem>
              {isAuthenticated && (
                <>
                  <DropdownSeparator />
                  <DropdownItem
                    icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                    onClick={async () => {
                      close();
                      await signOutUser();
                      onNavigate('login');
                    }}
                  >
                    {language === 'fr'
                      ? 'Se déconnecter'
                      : language === 'ar'
                        ? 'تسجيل الخروج'
                        : 'Sign Out'}
                  </DropdownItem>
                </>
              )}
            </div>
          )}
        </Dropdown>
      </div>
    </header>
  );
}
