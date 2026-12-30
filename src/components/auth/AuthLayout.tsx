import { ArrowLeft, Check, ChevronDown, Globe, Landmark, Monitor, Moon, Sun } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import type { Language, RouteId, ThemePreference } from '../../types/navigation.ts';
import { BrandMark, Dropdown, DropdownItem } from '../ui/index.ts';

const HERO_IMAGE_SRC = '/src/assets/images/wismu_academic_hero_1798407316101.jpg';
const LANGUAGE_CODES: Language[] = ['en', 'fr', 'ar'];

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  onNavigate: (route: RouteId) => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}

export function AuthLayout({
  title,
  subtitle,
  onNavigate,
  children,
  footer,
  maxWidthClass = 'max-w-[460px]',
}: AuthLayoutProps) {
  const { language, setLanguage, themePreference, setThemePreference, resolvedTheme, dir, t } =
    usePreferences();
  const at = AUTH_TRANSLATIONS[language];
  const [imgFailed, setImgFailed] = useState(false);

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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Architectural Brand Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 relative flex-col justify-between overflow-hidden bg-[var(--wismu-navy-950)] text-white p-10">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE_SRC}
            alt={at.layout.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#11314d] to-[#0f6b72]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0a1628]/95 via-[#0f213d]/75 to-[#0a1628]/80"
        />

        <div className="relative z-10">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-2.5 cursor-pointer rounded-[var(--radius-sm)] focus-visible:outline-offset-4"
            aria-label="WISMU"
          >
            <Landmark className="h-6 w-6 text-[#d4ad55]" aria-hidden="true" />
            <span className="text-xl font-bold tracking-[0.06em] text-white">WISMU</span>
          </button>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          <p className="font-serif italic text-xs tracking-[0.08em] text-[#e2c072]">
            {t.brand.tagline}
          </p>
          <p className="text-xl font-semibold leading-snug text-white">
            {t.brand.product}
          </p>
          <p className="text-sm leading-relaxed text-[#cbd7e6]">{at.layout.brandCaption}</p>
        </div>

        <div className="relative z-10 border-t border-white/15 pt-5 text-xs text-[#b5c4d8]">
          {at.layout.phaseNotice}
        </div>
      </aside>

      {/* Form Panel */}
      <div className="lg:col-span-7 flex flex-col min-h-screen">
        {/* Top utility bar */}
        <header className="flex items-center justify-between gap-4 px-4 sm:px-8 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => onNavigate('landing')}
                className="inline-flex items-center cursor-pointer"
                aria-label="WISMU"
              >
                <BrandMark />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="hidden lg:inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <ArrowLeft
                className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
              <span>{at.layout.backToHome}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Dropdown
              align="end"
              widthClass="w-40"
              trigger={({ isOpen, toggle }) => (
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={t.language.label}
                  aria-expanded={isOpen}
                  className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-md)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span className="font-mono uppercase">{language}</span>
                  <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
                </button>
              )}
            >
              {({ close }) => (
                <div>
                  {LANGUAGE_CODES.map((code) => (
                    <DropdownItem
                      key={code}
                      active={language === code}
                      onClick={() => {
                        setLanguage(code);
                        close();
                      }}
                      icon={
                        language === code ? (
                          <Check className="h-3.5 w-3.5 text-[var(--brand-secondary)]" aria-hidden="true" />
                        ) : (
                          <span className="inline-block w-3.5 font-mono text-[10px] uppercase text-[var(--text-muted)]">
                            {code}
                          </span>
                        )
                      }
                    >
                      {t.language[code]}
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
          </div>
        </header>

        {/* Centered form container */}
        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10">
          <div className={`w-full ${maxWidthClass} space-y-6`}>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {title}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{subtitle}</p>
            </div>

            <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 shadow-[var(--shadow-xs)]">
              {children}
            </div>

            {footer && (
              <div className="text-center text-sm text-[var(--text-secondary)]">{footer}</div>
            )}

            <p className="lg:hidden text-center text-[11px] text-[var(--text-muted)] leading-relaxed">
              {at.layout.phaseNotice}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
