import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  Mic,
  Presentation,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Users,
  BookOpenCheck,
  MonitorPlay,
} from 'lucide-react';
import { useState } from 'react';
import { LandingHeader } from '../components/landing/LandingHeader.tsx';
import {
  BrandMark,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/index.ts';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { LANDING_TRANSLATIONS } from '../i18n/landingTranslations.ts';
import type { RouteId } from '../types/navigation.ts';

const HERO_IMAGE_SRC = '/src/assets/images/wismu_academic_hero_1798407316101.jpg';
const PRESENCE_IMAGE_SRC = '/src/assets/images/wismu_presence_amphitheater_1798407589932.jpg';

interface LandingPageProps {
  onNavigate: (route: RouteId) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { language, dir, t } = usePreferences();
  const lt = LANDING_TRANSLATIONS[language];
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [presenceImgFailed, setPresenceImgFailed] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const pillarIcons = [Compass, Sparkles, Award];
  const audienceIcons = [
    GraduationCap,
    BookOpenCheck,
    Briefcase,
    Layers,
    MonitorPlay,
    UserCheck,
    Building2,
  ];
  const benefitIcons = [
    Compass,
    Sparkles,
    CheckCircle2,
    SlidersHorizontal,
    Globe,
    RefreshCw,
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <LandingHeader
        onNavigate={onNavigate}
        onScrollToSection={scrollToSection}
        showSectionLinks={true}
      />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {/* Subtle architectural dot-grid backdrop */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035] dark:opacity-[0.06]"
          >
            <defs>
              <pattern
                id="wismu-hero-grid"
                width="36"
                height="36"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 36 0 L 0 0 0 36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#wismu-hero-grid)" />
          </svg>

          <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[var(--brand-secondary)] tracking-[0.03em]">
                  {lt.hero.kicker}
                </p>

                <h1 className="mt-4 text-[clamp(2.25rem,4vw,3.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--text-primary)]">
                  {lt.hero.headline}
                </h1>

                <p className="mt-5 text-[16px] leading-[1.7] text-[var(--text-secondary)] max-w-[56ch]">
                  {lt.hero.supportingText}
                </p>

                <p className="mt-5 font-serif italic text-[13.5px] tracking-[0.06em] text-[var(--brand-accent)]">
                  {t.brand.tagline}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => onNavigate('register')}
                    endIcon={
                      <ArrowRight
                        className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                        aria-hidden="true"
                      />
                    }
                  >
                    {lt.hero.primaryCta}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => scrollToSection('pillars')}
                  >
                    {lt.hero.secondaryCta}
                  </Button>
                </div>

                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  {lt.hero.registrationNote}
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-72 sm:h-96 lg:h-full lg:min-h-[420px] w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--wismu-navy-900)] shadow-[var(--shadow-md)]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE_SRC}
                      alt={lt.hero.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0f213d] via-[#13384a] to-[#0f6b72] p-8 text-center text-white">
                      <Landmark className="h-12 w-12 text-[#d4ad55]" aria-hidden="true" />
                      <span className="text-xl font-semibold tracking-[0.06em]">WISMU</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. THE PROBLEM */}
        <section className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <p className="text-xs font-semibold text-[var(--brand-accent)] tracking-[0.04em]">
                {lt.problem.kicker}
              </p>
              <h2 className="text-2xl sm:text-[2rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
                {lt.problem.heading}
              </h2>
              <p className="text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
                {lt.problem.lead}
              </p>
            </div>

            <ol className="lg:col-span-7 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {lt.problem.items.map((item, idx) => (
                <li key={item.title} className="flex items-start gap-5 py-6">
                  <span className="font-mono tabular-nums text-xs font-medium text-[var(--brand-secondary)] pt-1 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 3. THE WISMU SOLUTION — THREE PILLARS */}
        <section
          id="pillars"
          className="scroll-mt-20 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold text-[var(--brand-secondary)] tracking-[0.04em]">
                {lt.solution.kicker}
              </p>
              <h2 className="text-2xl sm:text-[2rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
                {lt.solution.heading}
              </h2>
              <p className="text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
                {lt.solution.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {lt.solution.pillars.map((pillar, idx) => {
                const Icon = pillarIcons[idx];
                const iconTone =
                  idx === 0
                    ? 'text-[var(--wismu-navy-800)] bg-[var(--wismu-navy-50)] dark:bg-[var(--wismu-navy-800)]/60 dark:text-[#b5cce8]'
                    : idx === 1
                      ? 'text-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] dark:bg-[var(--wismu-teal-900)]/60 dark:text-[#96e0e5]'
                      : 'text-[var(--brand-accent)] bg-[var(--brand-accent-soft)] dark:text-[#ecd08f]';

                return (
                  <Card key={pillar.name} className="flex flex-col h-full">
                    <CardHeader>
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] ${iconTone}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono tabular-nums text-xs text-[var(--text-muted)]">
                          {pillar.index}
                        </span>
                      </div>
                      <CardTitle className="text-lg tracking-[0.01em]">{pillar.name}</CardTitle>
                      <p className="text-xs font-medium text-[var(--brand-secondary)]">
                        {pillar.subtitle}
                      </p>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-6">
                      <CardDescription>{pillar.description}</CardDescription>
                      <button
                        type="button"
                        onClick={() => onNavigate(pillar.route)}
                        className="group inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--brand-secondary)] transition-colors cursor-pointer w-fit"
                      >
                        <span>{pillar.linkLabel}</span>
                        <ArrowRight
                          className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 ${
                            dir === 'rtl' ? 'scale-x-[-1]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. WISMU PRESENCE */}
        <section
          id="presence"
          className="scroll-mt-20 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="relative h-72 sm:h-96 lg:h-full lg:min-h-[420px] w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--wismu-navy-900)] shadow-[var(--shadow-sm)]">
                {!presenceImgFailed ? (
                  <img
                    src={PRESENCE_IMAGE_SRC}
                    alt={lt.presence.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setPresenceImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0f213d] to-[#115358] p-8 text-center text-white">
                    <Presentation className="h-12 w-12 text-[#d4ad55]" aria-hidden="true" />
                    <span className="text-lg font-semibold">WISMU PRESENCE</span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center gap-5">
              <p className="text-xs font-semibold text-[var(--brand-accent)] tracking-[0.04em]">
                {lt.presence.kicker}
              </p>

              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-[2.125rem] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  {lt.presence.heading}
                </h2>
                <p className="text-base font-medium text-[var(--brand-secondary)]">
                  {lt.presence.subtitle}
                </p>
              </div>

              <p className="text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
                {lt.presence.description}
              </p>

              <div className="pt-2 space-y-4">
                <p className="text-xs font-semibold text-[var(--text-muted)] tracking-[0.03em]">
                  {lt.presence.pathwayLabel}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {lt.presence.pathways.map((pathway, idx) => {
                    const PathIcon = idx === 0 ? Users : Mic;
                    return (
                      <div
                        key={pathway.title}
                        className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2"
                      >
                        <PathIcon
                          className="h-4.5 w-4.5 text-[var(--brand-secondary)]"
                          aria-hidden="true"
                        />
                        <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                          {pathway.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {pathway.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="teal"
                  onClick={() => onNavigate('presence')}
                  endIcon={
                    <ArrowRight
                      className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                      aria-hidden="true"
                    />
                  }
                >
                  {lt.presence.cta}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section
          id="process"
          className="scroll-mt-20 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold text-[var(--brand-secondary)] tracking-[0.04em]">
                {lt.process.kicker}
              </p>
              <h2 className="text-2xl sm:text-[2rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
                {lt.process.heading}
              </h2>
              <p className="text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
                {lt.process.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {lt.process.steps.map((step, idx) => (
                <div
                  key={step.index}
                  className="relative flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-accent)]">
                        {step.index}
                      </span>
                      {idx < lt.process.steps.length - 1 && (
                        <ArrowRight
                          className={`hidden lg:inline h-4 w-4 text-[var(--text-muted)] ${
                            dir === 'rtl' ? 'scale-x-[-1]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {step.label}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. WHO CAN USE WISMU? */}
        <section
          id="audience"
          className="scroll-mt-20 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold text-[var(--brand-accent)] tracking-[0.04em]">
              {lt.audience.kicker}
            </p>
            <h2 className="text-2xl sm:text-[2rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
              {lt.audience.heading}
            </h2>
            <p className="text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
              {lt.audience.lead}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {lt.audience.groups.map((group, idx) => {
              const Icon = audienceIcons[idx % audienceIcons.length];
              return (
                <div
                  key={group.title}
                  className={`flex items-start gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 ${
                    idx === lt.audience.groups.length - 1 ? 'sm:col-span-2 lg:col-span-3' : ''
                  }`}
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] text-[var(--brand-secondary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {group.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. KEY BENEFITS */}
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold text-[var(--brand-secondary)] tracking-[0.04em]">
                {lt.benefits.kicker}
              </p>
              <h2 className="text-2xl sm:text-[2rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
                {lt.benefits.heading}
              </h2>
              <p className="text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
                {lt.benefits.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
              {lt.benefits.items.map((item, idx) => {
                const Icon = benefitIcons[idx % benefitIcons.length];
                return (
                  <div key={item.title} className="flex flex-col gap-3">
                    <Icon
                      className="h-5 w-5 text-[var(--brand-secondary)]"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. CALL TO ACTION */}
        <section className="bg-[var(--wismu-navy-900)] text-white dark:bg-[#0d1f3a]">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <p className="font-serif italic text-xs tracking-[0.08em] text-[#e0bd6c]">
                  {t.brand.tagline}
                </p>
                <h2 className="text-2xl sm:text-[2rem] font-semibold leading-[1.2] tracking-[-0.02em] text-white">
                  {lt.cta.heading}
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#c8d6e8]">
                  {lt.cta.body}
                </p>
                <p className="text-xs text-[#9cb0c9]">{lt.cta.note}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  size="lg"
                  onClick={() => onNavigate('register')}
                  className="bg-white text-[#0f213d] hover:bg-[#eef2f7] border-transparent"
                  endIcon={
                    <ArrowRight
                      className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                      aria-hidden="true"
                    />
                  }
                >
                  {lt.cta.primary}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => onNavigate('overview')}
                  className="border-white/30 text-white hover:bg-white/10"
                >
                  {lt.cta.secondary}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. FOOTER */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-3.5">
              <BrandMark />
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {lt.footer.aboutHeading}
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
                {lt.footer.aboutText}
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                {lt.footer.linksHeading}
              </h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('overview')}
                    className="hover:text-[var(--text-primary)] transition-colors cursor-pointer text-start"
                  >
                    {lt.footer.workspace}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('design-system')}
                    className="hover:text-[var(--text-primary)] transition-colors cursor-pointer text-start"
                  >
                    {lt.footer.designSystem}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('presence')}
                    className="hover:text-[var(--text-primary)] transition-colors cursor-pointer text-start"
                  >
                    WISMU PRESENCE
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                {lt.footer.legalHeading}
              </h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="hover:text-[var(--text-primary)] transition-colors cursor-pointer text-start"
                  >
                    {lt.footer.contact}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('privacy')}
                    className="hover:text-[var(--text-primary)] transition-colors cursor-pointer text-start"
                  >
                    {lt.footer.privacy}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('terms')}
                    className="hover:text-[var(--text-primary)] transition-colors cursor-pointer text-start"
                  >
                    {lt.footer.terms}
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                {lt.footer.socialHeading}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {lt.footer.socialPlaceholderNote}
              </p>
              <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
                {lt.footer.socials.map((label) => (
                  <li key={label}>{label}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
            <span>{lt.footer.copyright}</span>
            <span className="font-serif italic text-[var(--brand-accent)]">
              {t.brand.tagline}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
