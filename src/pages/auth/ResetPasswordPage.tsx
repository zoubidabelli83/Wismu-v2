import { ArrowLeft } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { AuthLayout } from '../../components/auth/AuthLayout.tsx';
import { PasswordInput } from '../../components/auth/PasswordInput.tsx';
import { PasswordStrengthMeter } from '../../components/auth/PasswordStrengthMeter.tsx';
import { Alert, Button } from '../../components/ui/index.ts';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import { confirmFirebasePasswordReset } from '../../lib/firebase.ts';
import type { AuthErrorCode } from '../../types/auth.ts';
import type { RouteId } from '../../types/navigation.ts';
import { evaluatePasswordStrength, mapFirebaseAuthError } from '../../utils/authValidation.ts';

interface ResetPasswordPageProps {
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
  params: URLSearchParams;
}

export function ResetPasswordPage({ onNavigate, params }: ResetPasswordPageProps) {
  const { language, dir, t } = usePreferences();
  const at = AUTH_TRANSLATIONS[language];
  const oobCode = params.get('oobCode') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string }>({});
  const [authError, setAuthError] = useState<AuthErrorCode | null>(null);
  const [resetDone, setResetDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => evaluatePasswordStrength(newPassword), [newPassword]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    if (!oobCode) {
      setAuthError('auth/invalid-action-code');
      return;
    }

    const nextErrors: { newPassword?: string; confirmPassword?: string } = {};
    if (!newPassword) {
      nextErrors.newPassword = at.validation.passwordRequired;
    } else if (strength.score < 2) {
      nextErrors.newPassword = at.validation.passwordWeak;
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = at.validation.confirmPasswordRequired;
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = at.validation.passwordMismatch;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await confirmFirebasePasswordReset(oobCode, newPassword);
      setResetDone(true);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={at.resetPassword.title}
      subtitle={at.resetPassword.subtitle}
      onNavigate={onNavigate}
      footer={
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
          >
            <ArrowLeft
              className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
              aria-hidden="true"
            />
            <span>{at.resetPassword.backToSignIn}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('forgot-password')}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline cursor-pointer"
          >
            {at.resetPassword.requestNewLink}
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {!oobCode && !resetDone && (
          <Alert variant="info" title={at.resetPassword.missingTokenTitle}>
            {at.resetPassword.missingTokenBody}
          </Alert>
        )}

        {resetDone && (
          <Alert
            variant="success"
            title={
              language === 'fr'
                ? 'Mot de passe mis à jour'
                : language === 'ar'
                  ? 'تم تحديث كلمة المرور'
                  : 'Password updated'
            }
          >
            {language === 'fr'
              ? 'Votre mot de passe a été réinitialisé. Vous pouvez maintenant vous connecter.'
              : language === 'ar'
                ? 'تم إعادة تعيين كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.'
                : 'Your password has been reset. You can now sign in with your new password.'}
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

        {!resetDone ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2.5">
              <PasswordInput
                label={at.fields.newPassword}
                autoComplete="new-password"
                placeholder={at.fields.newPasswordPlaceholder}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: undefined }));
                }}
                error={errors.newPassword}
                showLabel={at.fields.showPassword}
                hideLabel={at.fields.hidePassword}
                required
              />
              {newPassword.length > 0 && <PasswordStrengthMeter strength={strength} />}
            </div>

            <PasswordInput
              label={at.fields.confirmPassword}
              autoComplete="new-password"
              placeholder={at.fields.confirmPasswordPlaceholder}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword)
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              error={errors.confirmPassword}
              showLabel={at.fields.showPassword}
              hideLabel={at.fields.hidePassword}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="w-full"
            >
              {submitting ? at.resetPassword.submitting : at.resetPassword.submit}
            </Button>
          </form>
        ) : (
          <Button variant="primary" size="lg" className="w-full" onClick={() => onNavigate('login')}>
            {at.signIn.submit}
          </Button>
        )}
      </div>
    </AuthLayout>
  );
}
