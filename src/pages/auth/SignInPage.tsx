import { useState, type FormEvent } from 'react';
import { AuthLayout } from '../../components/auth/AuthLayout.tsx';
import { GoogleSignInButton } from '../../components/auth/GoogleSignInButton.tsx';
import { PasswordInput } from '../../components/auth/PasswordInput.tsx';
import { Alert, Button, Input } from '../../components/ui/index.ts';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import { signInWithFirebaseEmail, signInWithGoogle } from '../../lib/firebase.ts';
import type { AuthErrorCode } from '../../types/auth.ts';
import type { RouteId } from '../../types/navigation.ts';
import {
  extractFirebaseAuthCode,
  isValidEmail,
  mapFirebaseAuthError,
} from '../../utils/authValidation.ts';

interface SignInPageProps {
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
  nextRoute?: RouteId;
}

export function SignInPage({ onNavigate, nextRoute = 'overview' }: SignInPageProps) {
  const { language, t } = usePreferences();
  const at = AUTH_TRANSLATIONS[language];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [authError, setAuthError] = useState<AuthErrorCode | null>(null);
  const [rawAuthCode, setRawAuthCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const recordAuthError = (err: unknown) => {
    const mapped = mapFirebaseAuthError(err);
    const rawCode = extractFirebaseAuthCode(err);
    if (mapped === 'auth/unknown' && rawCode) {
      setRawAuthCode(rawCode);
    } else {
      setRawAuthCode(null);
    }
    if (rawCode && mapped !== 'auth/popup-closed') {
      console.warn('firebase_auth_error', { code: rawCode });
    }
    setAuthError(mapped);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setRawAuthCode(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      nextErrors.email = at.validation.emailRequired;
    } else if (!isValidEmail(email)) {
      nextErrors.email = at.validation.emailInvalid;
    }
    if (!password) {
      nextErrors.password = at.validation.passwordRequired;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await signInWithFirebaseEmail(email, password);
      if (!user.emailVerified) {
        onNavigate('verify-email');
      } else {
        onNavigate(nextRoute);
      }
    } catch (err) {
      recordAuthError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setRawAuthCode(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      onNavigate(nextRoute);
    } catch (err) {
      recordAuthError(err);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout
      title={at.signIn.title}
      subtitle={at.signIn.subtitle}
      onNavigate={onNavigate}
      footer={
        <span>
          {at.signIn.noAccount}{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="font-semibold text-[var(--brand-secondary)] hover:underline cursor-pointer"
          >
            {at.signIn.createLink}
          </button>
        </span>
      }
    >
      <div className="space-y-5">
        {authError && (
          <Alert
            variant="error"
            title={at.errors[authError].title}
            dismissLabel={t.common.dismiss}
            onDismiss={() => {
              setAuthError(null);
              setRawAuthCode(null);
            }}
          >
            {at.errors[authError].message}
            {authError === 'auth/unknown' && rawAuthCode && (
              <span className="mt-1.5 block font-mono text-xs opacity-80">{rawAuthCode}</span>
            )}
          </Alert>
        )}

        <GoogleSignInButton
          onClick={handleGoogleSignIn}
          loading={googleLoading}
          disabled={submitting}
        />

        <div className="relative flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--border-subtle)]" />
          <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">
            {at.layout.orDivider}
          </span>
          <div className="h-px flex-1 bg-[var(--border-subtle)]" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label={at.fields.email}
            type="email"
            autoComplete="email"
            placeholder={at.fields.emailPlaceholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={errors.email}
            required
          />

          <div className="space-y-1.5">
            <PasswordInput
              label={at.fields.password}
              autoComplete="current-password"
              placeholder={at.fields.passwordPlaceholder}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={errors.password}
              showLabel={at.fields.showPassword}
              hideLabel={at.fields.hidePassword}
              required
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
              >
                {at.signIn.forgotLink}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            disabled={googleLoading}
            className="w-full"
          >
            {submitting ? at.signIn.submitting : at.signIn.submit}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
