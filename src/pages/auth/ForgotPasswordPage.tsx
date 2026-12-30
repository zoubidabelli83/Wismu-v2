import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AuthLayout } from '../../components/auth/AuthLayout.tsx';
import { Alert, Button, Input } from '../../components/ui/index.ts';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import { requestFirebasePasswordReset } from '../../lib/firebase.ts';
import type { AuthErrorCode } from '../../types/auth.ts';
import type { RouteId } from '../../types/navigation.ts';
import { isValidEmail, mapFirebaseAuthError } from '../../utils/authValidation.ts';

interface ForgotPasswordPageProps {
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
}

export function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const { language, dir, t } = usePreferences();
  const at = AUTH_TRANSLATIONS[language];

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [authError, setAuthError] = useState<AuthErrorCode | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setSent(false);

    if (!email.trim()) {
      setError(at.validation.emailRequired);
      return;
    }
    if (!isValidEmail(email)) {
      setError(at.validation.emailInvalid);
      return;
    }

    setError(undefined);
    setSubmitting(true);
    try {
      await requestFirebasePasswordReset(email);
      setSent(true);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={at.forgotPassword.title}
      subtitle={at.forgotPassword.subtitle}
      onNavigate={onNavigate}
      footer={
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
          >
            <ArrowLeft
              className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
              aria-hidden="true"
            />
            <span>{at.forgotPassword.backToSignIn}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {sent && (
          <Alert
            variant="success"
            title={
              language === 'fr'
                ? 'Demande envoyée'
                : language === 'ar'
                  ? 'تم إرسال الطلب'
                  : 'Reset link sent'
            }
          >
            {language === 'fr'
              ? 'Si un compte correspond à cette adresse, un lien de réinitialisation vous a été envoyé.'
              : language === 'ar'
                ? 'إذا كان هناك حساب مرتبط بهذا البريد الإلكتروني، فقد تم إرسال رابط إعادة التعيين.'
                : 'If an account matches this email address, a password reset link has been sent to your inbox.'}
          </Alert>
        )}

        {authError && (
          <Alert
            variant="error"
            title={at.errors[authError].title}
            dismissLabel={t.common.dismiss}
            onDismiss={() => setAuthError(null)}
          >
            {at.errors[authError].message}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label={at.fields.email}
            type="email"
            autoComplete="email"
            placeholder={at.fields.emailPlaceholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(undefined);
            }}
            error={error}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            className="w-full"
          >
            {submitting ? at.forgotPassword.submitting : at.forgotPassword.submit}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
