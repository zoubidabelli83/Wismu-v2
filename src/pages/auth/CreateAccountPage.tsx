import { useId, useMemo, useState, type FormEvent } from 'react';
import { AuthLayout } from '../../components/auth/AuthLayout.tsx';
import { GoogleSignInButton } from '../../components/auth/GoogleSignInButton.tsx';
import { PasswordInput } from '../../components/auth/PasswordInput.tsx';
import { PasswordStrengthMeter } from '../../components/auth/PasswordStrengthMeter.tsx';
import { Alert, Button, Input, Select } from '../../components/ui/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { COUNTRIES } from '../../data/countries.ts';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import { registerWithFirebaseEmail, signInWithGoogle } from '../../lib/firebase.ts';
import {
  PROFESSIONAL_ROLES,
  type AuthErrorCode,
  type ProfessionalRole,
} from '../../types/auth.ts';
import type { Language, RouteId } from '../../types/navigation.ts';
import {
  evaluatePasswordStrength,
  extractFirebaseAuthCode,
  isValidEmail,
  mapFirebaseAuthError,
} from '../../utils/authValidation.ts';

interface CreateAccountPageProps {
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
}

interface RegisterErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  country?: string;
  professionalRole?: string;
  acceptedTerms?: string;
}

export function CreateAccountPage({ onNavigate }: CreateAccountPageProps) {
  const { language, setLanguage, t } = usePreferences();
  const { updateProfile } = useAuth();
  const at = AUTH_TRANSLATIONS[language];
  const consentId = useId();
  const consentErrorId = `${consentId}-error`;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [country, setCountry] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [professionalRole, setProfessionalRole] = useState<ProfessionalRole | ''>('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState<RegisterErrors>({});
  const [authError, setAuthError] = useState<AuthErrorCode | null>(null);
  const [rawAuthCode, setRawAuthCode] = useState<string | null>(null);
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);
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

  const passwordStrength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const clearFieldError = (field: keyof RegisterErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setRawAuthCode(null);
    setProfileSyncError(null);

    const nextErrors: RegisterErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = at.validation.fullNameRequired;
    }
    if (!email.trim()) {
      nextErrors.email = at.validation.emailRequired;
    } else if (!isValidEmail(email)) {
      nextErrors.email = at.validation.emailInvalid;
    }
    if (!password) {
      nextErrors.password = at.validation.passwordRequired;
    } else if (passwordStrength.score < 2) {
      nextErrors.password = at.validation.passwordWeak;
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = at.validation.confirmPasswordRequired;
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = at.validation.passwordMismatch;
    }
    if (!country) {
      nextErrors.country = at.validation.countryRequired;
    }
    if (!professionalRole) {
      nextErrors.professionalRole = at.validation.roleRequired;
    }
    if (!acceptedTerms) {
      nextErrors.acceptedTerms = at.validation.termsRequired;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await registerWithFirebaseEmail(email, password, fullName);
    } catch (err) {
      recordAuthError(err);
      setSubmitting(false);
      return;
    }

    try {
      // Sync user record & profile metadata to PostgreSQL using verified server-side identity
      await updateProfile({
        fullName: fullName.trim(),
        country,
        preferredLanguage,
        professionalRole: professionalRole as ProfessionalRole,
      });
      setLanguage(preferredLanguage);
      onNavigate('verify-email');
    } catch (err) {
      setProfileSyncError(
        err instanceof Error
          ? `Your account was created, but your profile could not be saved yet: ${err.message}`
          : 'Your account was created, but your profile could not be saved yet. Please sign in and retry.',
      );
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
      onNavigate('overview');
    } catch (err) {
      recordAuthError(err);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout
      title={at.createAccount.title}
      subtitle={at.createAccount.subtitle}
      onNavigate={onNavigate}
      maxWidthClass="max-w-[540px]"
      footer={
        <span>
          {at.createAccount.hasAccount}{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[var(--brand-secondary)] hover:underline cursor-pointer"
          >
            {at.createAccount.signInLink}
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
        {profileSyncError && (
          <Alert
            variant="error"
            title="Profile sync failed"
            dismissLabel={t.common.dismiss}
            onDismiss={() => setProfileSyncError(null)}
          >
            {profileSyncError}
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
            label={at.fields.fullName}
            type="text"
            autoComplete="name"
            placeholder={at.fields.fullNamePlaceholder}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError('fullName');
            }}
            error={errors.fullName}
            required
          />

          <Input
            label={at.fields.email}
            type="email"
            autoComplete="email"
            placeholder={at.fields.emailPlaceholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            error={errors.email}
            required
          />

          <div className="space-y-2.5">
            <PasswordInput
              label={at.fields.password}
              autoComplete="new-password"
              placeholder={at.fields.passwordPlaceholder}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError('password');
              }}
              error={errors.password}
              showLabel={at.fields.showPassword}
              hideLabel={at.fields.hidePassword}
              required
            />
            {password.length > 0 && <PasswordStrengthMeter strength={passwordStrength} />}
          </div>

          <PasswordInput
            label={at.fields.confirmPassword}
            autoComplete="new-password"
            placeholder={at.fields.confirmPasswordPlaceholder}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError('confirmPassword');
            }}
            error={errors.confirmPassword}
            showLabel={at.fields.showPassword}
            hideLabel={at.fields.hidePassword}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label={at.fields.country}
              placeholder={at.fields.countryPlaceholder}
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                clearFieldError('country');
              }}
              error={errors.country}
              options={COUNTRIES.map((c) => ({ value: c.code, label: c.label }))}
              required
            />

            <Select
              label={at.fields.preferredLanguage}
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as Language)}
              options={[
                { value: 'en', label: t.language.en },
                { value: 'fr', label: t.language.fr },
                { value: 'ar', label: t.language.ar },
              ]}
              required
            />
          </div>

          <Select
            label={at.fields.professionalRole}
            placeholder={at.fields.rolePlaceholder}
            value={professionalRole}
            onChange={(e) => {
              setProfessionalRole(e.target.value as ProfessionalRole);
              clearFieldError('professionalRole');
            }}
            error={errors.professionalRole}
            options={PROFESSIONAL_ROLES.map((role) => ({
              value: role,
              label: at.roles[role],
            }))}
            required
          />

          {/* Terms & Privacy Consent */}
          <div className="space-y-1.5 pt-1">
            <label
              htmlFor={consentId}
              className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] leading-relaxed cursor-pointer"
            >
              <input
                id={consentId}
                type="checkbox"
                checked={acceptedTerms}
                aria-invalid={errors.acceptedTerms ? 'true' : undefined}
                aria-describedby={errors.acceptedTerms ? consentErrorId : undefined}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  clearFieldError('acceptedTerms');
                }}
                className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--brand-secondary)] shrink-0 cursor-pointer"
              />
              <span>
                {at.fields.termsPrefix}
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
                >
                  {at.fields.termsLink}
                </button>
                {at.fields.termsMiddle}
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
                >
                  {at.fields.privacyLink}
                </button>
                {at.fields.termsSuffix}
              </span>
            </label>
            {errors.acceptedTerms && (
              <p
                id={consentErrorId}
                className="text-xs font-medium text-[var(--status-error-fg)]"
              >
                {errors.acceptedTerms}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            disabled={googleLoading}
            className="w-full"
          >
            {submitting ? at.createAccount.submitting : at.createAccount.submit}
          </Button>

          <p className="text-[11px] text-center text-[var(--text-muted)]">
            {at.createAccount.privacyNote}
          </p>
        </form>
      </div>
    </AuthLayout>
  );
}
