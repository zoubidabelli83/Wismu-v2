import { Check, ChevronDown, Globe, Menu, Monitor, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import {
  AUTH_TRANSLATIONS,
  LANDING_TRANSLATIONS,
  SUPPORTED_LANGUAGES,
} from '../../i18n/index.ts';
import type { RouteId, ThemePreference } from '../../types/navigation.ts';
import { BrandMark, Button, Dropdown, DropdownItem } from '../ui/index.ts';

interface LandingHeaderProps {
  onNavigate: (route: RouteId) => void;
  onScrollToSection?: (sectionId: string) => void;
  showSectionLinks?: boolean;
}


export function LandingHeader({
  onNavigate,
  onScrollToSection,
  showSectionLinks = true,
}: LandingHeaderProps) {
  const { language, setLanguage, themePreference, setThemePreference, resolvedTheme, t } =
    usePreferences();
  const lt = LANDING_TRANSLATIONS[language];
  const at = AUTH_TRANSLATIONS[language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sectionLinks = [
    { id: 'pillars', label: lt.nav.pillars },
    { id: 'presence', label: lt.nav.presence },
    { id: 'process', label: lt.nav.process },
    { id: 'audience', label: lt.nav.audience },
  ];

  const handleSectionClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (onScrollToSection) {
      onScrollToSection(sectionId);
    } else {
      onNavigate('landing');
    }
  };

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
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer rounded-[var(--radius-sm)] focus-visible:outline-offset-4"
          aria-label="WISMU"
        >
          <BrandMark />
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        {showSectionLinks && (
          <nav
            aria-label="Landing sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]"
          >
            {sectionLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleSectionClick(link.id)}
                className="whitespace-nowrap shrink-0 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}

        {/* Zone 3: Language, Theme, and Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Dropdown
            align="end"
            widthClass="w-40"
            trigger={({ isOpen, toggle }) => (
              <button
                type="button"
                onClick={toggle}
                aria-label={t.language.label}
                aria-expanded={isOpen}
                className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-md)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-mono uppercase">{language}</span>
                <ChevronDown className="h-3 w-3 opacity-70 hidden sm:inline" aria-hidden="true" />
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
                        <Check
                          className="h-3.5 w-3.5 text-[var(--brand-secondary)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          dir="ltr"
                          className="inline-block w-3.5 font-mono text-[10px] uppercase text-[var(--text-muted)]"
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

          <Dropdown
            align="end"
            widthClass="w-36"
            trigger={({ isOpen, toggle }) => (
              <button
                type="button"
                onClick={toggle}
                aria-label={t.theme.label}
                aria-expanded={isOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
              >
                {themeIcon}
              </button>
            )}
          >
            {({ close }) => (
              <div>
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <DropdownItem
                      key={opt.value}
                      active={themePreference === opt.value}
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

          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="hidden sm:inline-flex h-9 items-center rounded-[var(--radius-md)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {at.signIn.submit}
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate('register')}
            className="hidden sm:inline-flex ms-0.5 h-9 px-4"
          >
            {lt.nav.startDesigning}
          </Button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? lt.nav.closeMenu : lt.nav.openMenu}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 space-y-2 shadow-[var(--shadow-md)]">
          {showSectionLinks &&
            sectionLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleSectionClick(link.id)}
                className="block w-full rounded-[var(--radius-md)] px-3 py-2.5 text-start text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('overview');
            }}
            className="block w-full rounded-[var(--radius-md)] px-3 py-2.5 text-start text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {lt.nav.workspace}
          </button>
          <div className="pt-2 flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('login');
              }}
            >
              {at.signIn.submit}
            </Button>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('register');
              }}
            >
              {lt.nav.startDesigning}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
