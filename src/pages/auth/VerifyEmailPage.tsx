import { CheckCircle2, MailCheck, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { AuthLayout } from '../../components/auth/AuthLayout.tsx';
import { Alert, Button } from '../../components/ui/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { usePreferences } from '../../context/PreferencesContext.tsx';
import { AUTH_TRANSLATIONS } from '../../i18n/authTranslations.ts';
import { resendFirebaseVerificationEmail } from '../../lib/firebase.ts';
import type { AuthErrorCode } from '../../types/auth.ts';
import type { RouteId } from '../../types/navigation.ts';
import { mapFirebaseAuthError } from '../../utils/authValidation.ts';

interface VerifyEmailPageProps {
  onNavigate: (route: RouteId, query?: Record<string, string>) => void;
}

export function VerifyEmailPage({ onNavigate }: VerifyEmailPageProps) {
  const { language, t } = usePreferences();
  const { firebaseUser, isEmailVerified, refreshVerificationState } = useAuth();
  const at = AUTH_TRANSLATIONS[language];

  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [resentSuccess, setResentSuccess] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorCode | null>(null);

  const handleResend = async () => {
    setAuthError(null);
    setResentSuccess(false);
    setResending(true);
    try {
      await resendFirebaseVerificationEmail();
      setResentSuccess(true);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setResending(false);
    }
  };

  const handleCheckVerified = async () => {
    setAuthError(null);
    setChecking(true);
    try {
      const verified = await refreshVerificationState();
      if (verified) {
        onNavigate('overview');
      }
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setChecking(false);
    }
  };

  return (
    <AuthLayout
      title={at.verifyEmail.title}
      subtitle={at.verifyEmail.subtitle}
      onNavigate={onNavigate}
      footer={
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
          >
            {at.verifyEmail.backToSignIn}
          </button>
          <span className="text-[var(--border-strong)]" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline cursor-pointer"
          >
            {at.verifyEmail.createAccount}
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--wismu-teal-50)] text-[var(--brand-secondary)] dark:bg-[var(--wismu-teal-900)]/55 dark:text-[#98e1e6]">
            {isEmailVerified ? (
              <CheckCircle2 className="h-7 w-7 text-[var(--status-success-fg)]" aria-hidden="true" />
            ) : (
              <MailCheck className="h-7 w-7" aria-hidden="true" />
            )}
          </div>
        </div>

        {firebaseUser ? (
          <Alert
            variant={isEmailVerified ? 'success' : 'info'}
            title={
              isEmailVerified
                ? language === 'fr'
                  ? 'Adresse e-mail vérifiée'
                  : language === 'ar'
                    ? 'تم التحقق من البريد الإلكتروني'
                    : 'Email address verified'
                : firebaseUser.email || at.verifyEmail.statusTitle
            }
          >
            {isEmailVerified
              ? language === 'fr'
                ? 'Votre adresse est confirmée. Vous pouvez accéder à votre espace de travail.'
                : language === 'ar'
                  ? 'تم تأكيد بريدك الإلكتروني. يمكنك الدخول إلى مساحة العمل الآن.'
                  : 'Your email address is verified. You can enter your workspace now.'
              : language === 'fr'
                ? 'Ouvrez le lien de vérification envoyé à votre boîte mail puis actualisez votre statut.'
                : language === 'ar'
                  ? 'افتح رابط التحقق المرسل إلى بريدك الإلكتروني ثم حدّث الحالة.'
                  : 'Open the verification link sent to your inbox, then check your verification status below.'}
          </Alert>
        ) : (
          <Alert variant="info" title={at.verifyEmail.statusTitle}>
            {at.verifyEmail.statusBody}
          </Alert>
        )}

        {resentSuccess && (
          <Alert
            variant="success"
            title={
              language === 'fr'
                ? 'E-mail renvoyé'
                : language === 'ar'
                  ? 'تمت إعادة الإرسال'
                  : 'Verification email sent'
            }
            dismissLabel={t.common.dismiss}
            onDismiss={() => setResentSuccess(false)}
          />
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

        {firebaseUser && (
          <div className="space-y-2.5">
            {isEmailVerified ? (
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigate('overview')}
                className="w-full"
              >
                {t.nav.overview}
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  loading={checking}
                  onClick={handleCheckVerified}
                  startIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                  className="w-full"
                >
                  {language === 'fr'
                    ? 'J’ai vérifié — actualiser'
                    : language === 'ar'
                      ? 'تم التحقق — تحديث الحالة'
                      : 'I have verified — continue'}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  loading={resending}
                  onClick={handleResend}
                  className="w-full"
                >
                  {resending ? at.verifyEmail.resending : at.verifyEmail.resendButton}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
