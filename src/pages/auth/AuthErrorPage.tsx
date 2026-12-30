import { AlertTriangle } from 'lucide-react';
import { AuthLayout } from '../../components/auth/AuthLayout.tsx';
import { Badge, Button } from '../../components/ui/index.ts';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import type { RouteId } from '../../types/navigation.ts';
import { isAuthErrorCode } from '../../utils/authValidation.ts';

interface AuthErrorPageProps {
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
  params: URLSearchParams;
}

export function AuthErrorPage({ onNavigate, params }: AuthErrorPageProps) {
  const { language } = usePreferences();
  const at = AUTH_TRANSLATIONS[language];

  const rawCode = params.get('code');
  const code = isAuthErrorCode(rawCode) ? rawCode : 'auth/unknown';
  const copy = at.errors[code];

  return (
    <AuthLayout
      title={copy.title}
      subtitle={at.authError.kicker}
      onNavigate={onNavigate}
      footer={
        <p className="text-xs text-[var(--text-muted)]">{at.authError.previewNote}</p>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-xl)] border border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-[var(--status-error-fg)]">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>
        </div>

        <p className="text-sm text-center text-[var(--text-secondary)] leading-relaxed">
          {copy.message}
        </p>

        <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
          <span>{at.authError.codeLabel}:</span>
          <Badge variant="error">
            <span className="font-mono">{code}</span>
          </Badge>
        </div>

        <div className="pt-2 flex flex-col gap-2.5">
          <Button
            variant="primary"
            size="lg"
            onClick={() => onNavigate('login')}
            className="w-full"
          >
            {at.authError.returnSignIn}
          </Button>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="outline" onClick={() => onNavigate('register')}>
              {at.authError.createAccount}
            </Button>
            <Button variant="ghost" onClick={() => onNavigate('landing')}>
              {at.authError.backHome}
            </Button>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
