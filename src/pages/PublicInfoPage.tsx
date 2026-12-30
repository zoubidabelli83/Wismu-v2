import { ArrowLeft, Mail } from 'lucide-react';
import { LandingHeader } from '../components/landing/LandingHeader.tsx';
import { Alert, Button, Card, CardContent, CardHeader, CardTitle } from '../components/ui/index.ts';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { LANDING_TRANSLATIONS } from '../i18n/landingTranslations.ts';
import type { RouteId } from '../types/navigation.ts';

interface PublicInfoPageProps {
  page: 'contact' | 'privacy' | 'terms';
  onNavigate: (route: RouteId) => void;
}

export function PublicInfoPage({ page, onNavigate }: PublicInfoPageProps) {
  const { language, dir } = usePreferences();
  const lt = LANDING_TRANSLATIONS[language];
  const info = lt.publicInfo;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <LandingHeader onNavigate={onNavigate} showSectionLinks={false} />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('landing')}
            startIcon={
              <ArrowLeft
                className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                aria-hidden="true"
              />
            }
          >
            {info.backToHome}
          </Button>
        </div>

        <Alert variant="info" title={info.draftNoticeTitle}>
          {info.draftNoticeBody}
        </Alert>

        {page === 'contact' && (
          <div className="space-y-6">
            <header className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {info.contact.title}
              </h1>
              <p className="text-base text-[var(--text-secondary)]">{info.contact.subtitle}</p>
            </header>

            <Card>
              <CardContent className="mt-0 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {info.contact.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[var(--brand-secondary)]" aria-hidden="true" />
                  <CardTitle>{info.contact.channelsHeading}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {info.contact.channelNote}
              </CardContent>
            </Card>
          </div>
        )}

        {(page === 'privacy' || page === 'terms') && (
          <div className="space-y-6">
            <header className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {info[page].title}
              </h1>
              <p className="text-base text-[var(--text-secondary)]">{info[page].subtitle}</p>
            </header>

            <div className="space-y-4">
              {info[page].sections.map((section) => (
                <Card key={section.heading}>
                  <CardHeader>
                    <CardTitle>{section.heading}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {section.body}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => onNavigate('landing')}>
            {info.backToHome}
          </Button>
          <Button variant="outline" onClick={() => onNavigate('overview')}>
            {info.openWorkspace}
          </Button>
        </div>
      </main>
    </div>
  );
}
