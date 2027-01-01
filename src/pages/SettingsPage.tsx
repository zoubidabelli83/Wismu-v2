import {
  ArrowRight,
  Database,
  Globe,
  KeyRound,
  LogOut,
  MailCheck,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  Select,
  Tabs,
} from '../components/ui/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { COUNTRIES } from '../data/countries.ts';
import { AUTH_TRANSLATIONS, SUPPORTED_LANGUAGES } from '../i18n/index.ts';
import {
  requestFirebasePasswordReset,
  resendFirebaseVerificationEmail,
} from '../lib/firebase.ts';
import { aiApi } from '../services/api/wismuApi.ts';
import { PROFESSIONAL_ROLES, type ExperienceLevel } from '../types/auth.ts';
import { DEFAULT_ASSIGNED_ROLE, WISMU_ROLE_METADATA } from '../types/roles.ts';
import type { Language, RouteId, ThemePreference } from '../types/navigation.ts';

interface SettingsPageProps {
  onNavigate: (route: RouteId) => void;
}

export function SettingsPage({ onNavigate }: SettingsPageProps) {
  const {
    t,
    language,
    setLanguage,
    dir,
    themePreference,
    setThemePreference,
    sidebarDefaultCollapsed,
    setSidebarDefaultCollapsed,
    resetPreferences,
  } = usePreferences();
  const {
    firebaseUser,
    profile,
    isEmailVerified,
    updateProfile,
    syncPreferences,
    signOutUser,
    profileError,
  } = useAuth();
  const at = AUTH_TRANSLATIONS[language];

  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'governance' | 'design'>(
    'profile',
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [sendingResetEmail, setSendingResetEmail] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [dismissedProfileError, setDismissedProfileError] = useState(false);
  const [aiStatus, setAiStatus] = useState<
    'checking' | 'configured' | 'unconfigured' | 'unavailable'
  >('checking');

  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [professionalRole, setProfessionalRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('intermediate');

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || firebaseUser?.displayName || '');
      setCountry(profile.country || '');
      setPreferredLanguage((profile.preferredLanguage || language) as Language);
      setProfessionalRole(profile.professionalRole || '');
      setExperienceLevel((profile.experienceLevel || 'intermediate') as ExperienceLevel);
    }
  }, [profile, firebaseUser, language]);

  useEffect(() => {
    setDismissedProfileError(false);
  }, [profileError]);

  useEffect(() => {
    if (activeTab !== 'governance') return;
    if (aiStatus === 'configured') return;
    let active = true;
    setAiStatus('checking');
    aiApi
      .status()
      .then((res) => {
        if (active) setAiStatus(res.status.configured ? 'configured' : 'unconfigured');
      })
      .catch(() => {
        if (active) setAiStatus('unavailable');
      });
    return () => {
      active = false;
    };
  }, [activeTab, profileError]); // eslint-disable-line react-hooks/exhaustive-deps

  const notifySaved = (msg?: string) => {
    setErrorBanner(null);
    setSavedBanner(msg ?? t.settings.savedNotice);
  };

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setErrorBanner(null);
    setSavedBanner(null);
    setSavingProfile(true);
    try {
      await updateProfile({
        fullName: fullName.trim() || undefined,
        country,
        preferredLanguage,
        professionalRole,
        experienceLevel,
      });
      await syncPreferences({ language: preferredLanguage, theme: themePreference });
      setLanguage(preferredLanguage);
      notifySaved(
        language === 'fr'
          ? 'Profil enregistré dans PostgreSQL.'
          : language === 'ar'
            ? 'تم حفظ الملف الشخصي في PostgreSQL.'
            : 'Profile saved to PostgreSQL.',
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    setErrorBanner(null);
    setResendingEmail(true);
    try {
      await resendFirebaseVerificationEmail();
      notifySaved(
        language === 'fr'
          ? 'E-mail de vérification envoyé.'
          : language === 'ar'
            ? 'تم إرسال رسالة التحقق.'
            : 'Verification email sent.',
      );
    } catch {
      setErrorBanner(
        language === 'fr'
          ? 'Impossible d’envoyer l’e-mail de vérification.'
          : language === 'ar'
            ? 'تعذّر إرسال رسالة التحقق.'
            : 'Unable to send verification email right now.',
      );
    } finally {
      setResendingEmail(false);
    }
  };

  const handleSendPasswordReset = async () => {
    const email = firebaseUser?.email?.trim();
    if (!email) return;
    setErrorBanner(null);
    setSendingResetEmail(true);
    try {
      await requestFirebasePasswordReset(email);
      notifySaved(
        language === 'fr'
          ? 'E-mail de réinitialisation du mot de passe envoyé.'
          : language === 'ar'
            ? 'تم إرسال رسالة إعادة تعيين كلمة المرور.'
            : 'Password reset email sent.',
      );
    } catch {
      setErrorBanner(
        language === 'fr'
          ? 'Impossible d’envoyer l’e-mail de réinitialisation.'
          : language === 'ar'
            ? 'تعذّر إرسال رسالة إعادة تعيين كلمة المرور.'
            : 'Unable to send password reset email right now.',
      );
    } finally {
      setSendingResetEmail(false);
    }
  };

  const signInProviders = (firebaseUser?.providerData ?? []).map((p) => p.providerId);
  const hasPasswordProvider = signInProviders.includes('password');
  const providerSummary = signInProviders.length
    ? signInProviders
        .map((id) => (id === 'google.com' ? 'Google' : id === 'password' ? 'Email & Password' : id))
        .join(', ')
    : 'Firebase Authentication';
  const lastSignInDisplay = firebaseUser?.metadata.lastSignInTime
    ? new Date(firebaseUser.metadata.lastSignInTime).toLocaleString(language)
    : '—';
  const createdDisplay = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(language)
    : firebaseUser?.metadata.creationTime
      ? new Date(firebaseUser.metadata.creationTime).toLocaleDateString(language)
      : '—';
  const defaultRoleMeta = WISMU_ROLE_METADATA[DEFAULT_ASSIGNED_ROLE];

  const themeOptions: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
    { value: 'light', label: t.theme.light, icon: Sun },
    { value: 'dark', label: t.theme.dark, icon: Moon },
    { value: 'system', label: t.theme.system, icon: Monitor },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          {t.settings.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-[68ch] leading-relaxed">
          {t.settings.subtitle}
        </p>
      </header>

      {savedBanner && (
        <Alert
          variant="success"
          title={savedBanner}
          dismissLabel={t.common.dismiss}
          onDismiss={() => setSavedBanner(null)}
        />
      )}

      {(errorBanner || (profileError && !dismissedProfileError)) && (
        <Alert
          variant="error"
          title={errorBanner || profileError || t.settings.genericErrorTitle}
          dismissLabel={t.common.dismiss}
          onDismiss={() => {
            setErrorBanner(null);
            setDismissedProfileError(true);
          }}
        />
      )}

      <Tabs
        ariaLabel={t.settings.title}
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: 'profile',
            label:
              language === 'fr' ? 'Profil & compte' : language === 'ar' ? 'الحساب والملف الشخصي' : 'Account & Profile',
          },
          { id: 'preferences', label: t.settings.tabPreferences },
          { id: 'governance', label: t.settings.tabArchitecture },
          { id: 'design', label: t.settings.tabDesignSystem },
        ]}
      />

      {activeTab === 'profile' && (
        <div className="space-y-6 max-w-3xl">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>{firebaseUser?.email || at.fields.email}</CardTitle>
                  <CardDescription>
                    {language === 'fr'
                      ? 'Identité vérifiée par Firebase Authentication et synchronisée avec PostgreSQL.'
                      : language === 'ar'
                        ? 'هوية موثّقة عبر Firebase Authentication ومتزامنة مع PostgreSQL.'
                        : 'Identity verified via Firebase Authentication and stored in PostgreSQL.'}
                  </CardDescription>
                </div>
                <Badge variant={isEmailVerified ? 'success' : 'warning'}>
                  {isEmailVerified
                    ? language === 'fr'
                      ? 'E-mail vérifié'
                      : language === 'ar'
                        ? 'تم التحقق'
                        : 'Verified'
                    : language === 'fr'
                      ? 'En attente de vérification'
                      : language === 'ar'
                        ? 'بانتظار التحقق'
                        : 'Unverified'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <Input
                  label={at.fields.fullName}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label={at.fields.country}
                    placeholder={at.fields.countryPlaceholder}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    options={COUNTRIES.map((c) => ({ value: c.code, label: c.label }))}
                  />

                  <Select
                    label={at.fields.preferredLanguage}
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                    options={SUPPORTED_LANGUAGES.map((opt) => ({
                      value: opt.code,
                      label: opt.nativeName,
                    }))}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label={at.fields.professionalRole}
                    placeholder={at.fields.rolePlaceholder}
                    value={professionalRole}
                    onChange={(e) => setProfessionalRole(e.target.value)}
                    options={PROFESSIONAL_ROLES.map((role) => ({
                      value: role,
                      label: at.roles[role],
                    }))}
                  />

                  <Select
                    label={
                      language === 'fr'
                        ? 'Niveau d’expérience'
                        : language === 'ar'
                          ? 'مستوى الخبرة'
                          : 'Experience level'
                    }
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                    options={[
                      {
                        value: 'beginner',
                        label: language === 'fr' ? 'Débutant' : language === 'ar' ? 'مبتدئ' : 'Beginner',
                      },
                      {
                        value: 'intermediate',
                        label:
                          language === 'fr' ? 'Intermédiaire' : language === 'ar' ? 'متوسط' : 'Intermediate',
                      },
                      {
                        value: 'advanced',
                        label: language === 'fr' ? 'Avancé' : language === 'ar' ? 'متقدم' : 'Advanced',
                      },
                    ]}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {!isEmailVerified && (
                      <Button
                        type="button"
                        variant="outline"
                        loading={resendingEmail}
                        startIcon={<MailCheck className="h-4 w-4" aria-hidden="true" />}
                        onClick={handleResendVerification}
                      >
                        {at.verifyEmail.resendButton}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      startIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                      onClick={async () => {
                        await signOutUser();
                        onNavigate('login');
                      }}
                    >
                      {language === 'fr'
                        ? 'Se déconnecter'
                        : language === 'ar'
                          ? 'تسجيل الخروج'
                          : 'Sign Out'}
                    </Button>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    loading={savingProfile}
                    startIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                  >
                    {t.common.save}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>
                    {language === 'fr'
                      ? 'Sécurité & session'
                      : language === 'ar'
                        ? 'الأمان والجلسة'
                        : 'Account Security & Session'}
                  </CardTitle>
                  <CardDescription>
                    {language === 'fr'
                      ? 'Informations de connexion et rôle géré par le serveur.'
                      : language === 'ar'
                        ? 'معلومات الجلسة والصلاحية المُدارة من الخادم.'
                        : 'Sign-in method, session activity, and backend-managed access role.'}
                  </CardDescription>
                </div>
                <Badge variant="navy">{defaultRoleMeta.label}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    {language === 'fr' ? 'Méthode de connexion' : language === 'ar' ? 'طريقة الدخول' : 'Sign-in method'}
                  </dt>
                  <dd className="mt-1 text-[var(--text-primary)] font-medium">{providerSummary}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    {language === 'fr' ? 'Dernière connexion' : language === 'ar' ? 'آخر تسجيل دخول' : 'Last sign-in'}
                  </dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{lastSignInDisplay}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    {language === 'fr' ? 'Compte créé le' : language === 'ar' ? 'تاريخ الإنشاء' : 'Account created'}
                  </dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{createdDisplay}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    {language === 'fr' ? 'Statut du compte' : language === 'ar' ? 'حالة الحساب' : 'Account status'}
                  </dt>
                  <dd className="mt-1 text-[var(--text-primary)]">
                    {isEmailVerified
                      ? language === 'fr' ? 'Actif (e-mail vérifié)' : language === 'ar' ? 'نشط (بريد موثّق)' : 'Active (verified)'
                      : language === 'fr' ? 'Vérification en attente' : language === 'ar' ? 'بانتظار التحقق' : 'Verification pending'}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                <p className="text-xs text-[var(--text-secondary)] max-w-[54ch]">
                  {language === 'fr'
                    ? 'Les rôles d’accès et la suppression complète du compte sont vérifiés côté serveur uniquement.'
                    : language === 'ar'
                      ? 'تُدار صلاحيات الوصول وطلبات حذف الحساب الكامل من الخادم فقط.'
                      : 'Access roles are assigned and verified strictly by the backend. Full account deletion requires backend re-authentication and operator confirmation.'}
                </p>
                {hasPasswordProvider && (
                  <Button
                    type="button"
                    variant="outline"
                    loading={sendingResetEmail}
                    startIcon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
                    onClick={handleSendPasswordReset}
                  >
                    {language === 'fr'
                      ? 'Réinitialiser le mot de passe'
                      : language === 'ar'
                        ? 'إعادة تعيين كلمة المرور'
                        : 'Send Password Reset Email'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'preferences' && (
        <div className="space-y-6 max-w-3xl">
          {/* Theme */}
          <Card>
            <CardHeader>
              <CardTitle>{t.settings.appearanceTitle}</CardTitle>
              <CardDescription>{t.settings.appearanceDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = themePreference === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={async () => {
                        setThemePreference(opt.value);
                        setErrorBanner(null);
                        setSavedBanner(null);
                        try {
                          await syncPreferences({ theme: opt.value });
                          notifySaved();
                        } catch (err) {
                          setErrorBanner(
                            err instanceof Error
                              ? `${t.settings.appliedLocallyPrefix} ${err.message}`
                              : t.settings.syncPreferenceFallbackError,
                          );
                        }
                      }}
                      className={`flex items-center justify-center gap-2 rounded-[var(--radius-md)] border px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--brand-secondary)] bg-[var(--wismu-teal-50)] text-[var(--wismu-teal-800)] dark:bg-[var(--wismu-teal-900)]/45 dark:text-[#9ee4e9]'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Language & RTL */}
          <Card>
            <CardHeader>
              <CardTitle>{t.settings.languageTitle}</CardTitle>
              <CardDescription>{t.settings.languageDescription}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-w-xs">
                <Select
                  label={t.language.label}
                  value={language}
                  onChange={async (e) => {
                    const nextLang = e.target.value as Language;
                    setLanguage(nextLang);
                    setErrorBanner(null);
                    setSavedBanner(null);
                    try {
                      await syncPreferences({ language: nextLang });
                      notifySaved();
                    } catch (err) {
                      setErrorBanner(
                        err instanceof Error
                          ? `${t.settings.appliedLocallyPrefix} ${err.message}`
                          : t.settings.syncPreferenceFallbackError,
                      );
                    }
                  }}
                  options={SUPPORTED_LANGUAGES.map((opt) => ({
                    value: opt.code,
                    label: opt.nativeName,
                  }))}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <Globe className="h-3.5 w-3.5 text-[var(--brand-secondary)]" aria-hidden="true" />
                <span>{t.language.directionLabel}:</span>
                <Badge variant="navy">{dir === 'rtl' ? t.language.rtl : t.language.ltr}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Sidebar default */}
          <Card>
            <CardHeader>
              <CardTitle>{t.settings.navigationTitle}</CardTitle>
              <CardDescription>{t.settings.navigationDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-w-xs">
                <Select
                  label={t.settings.sidebarDefaultLabel}
                  value={sidebarDefaultCollapsed ? 'collapsed' : 'expanded'}
                  onChange={(e) => {
                    setSidebarDefaultCollapsed(e.target.value === 'collapsed');
                    notifySaved();
                  }}
                  options={[
                    { value: 'expanded', label: t.settings.sidebarExpanded },
                    { value: 'collapsed', label: t.settings.sidebarCollapsed },
                  ]}
                />
              </div>
            </CardContent>
          </Card>

          {/* Reset */}
          <div className="flex items-center justify-end pt-2">
            <Button
              variant="outline"
              startIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setResetModalOpen(true)}
            >
              {t.settings.resetPreferences}
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'governance' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-1">
                <Shield className="h-5 w-5 text-[var(--brand-secondary)]" aria-hidden="true" />
                <Badge variant="success">{t.settings.statusActive}</Badge>
              </div>
              <CardTitle>{t.settings.accountCardTitle}</CardTitle>
              <CardDescription>{t.settings.accountCardBody}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-1">
                <Database className="h-5 w-5 text-[var(--brand-secondary)]" aria-hidden="true" />
                <Badge variant={profileError ? 'warning' : profile ? 'success' : 'neutral'}>
                  {profileError
                    ? t.settings.statusUnavailable
                    : profile
                      ? t.settings.statusActive
                      : t.settings.statusPending}
                </Badge>
              </div>
              <CardTitle>{t.settings.dataCardTitle}</CardTitle>
              <CardDescription>
                {profileError ? profileError : t.settings.dataCardBody}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-1">
                <Sparkles className="h-5 w-5 text-[var(--brand-accent)]" aria-hidden="true" />
                <Badge
                  variant={
                    aiStatus === 'configured'
                      ? 'success'
                      : aiStatus === 'checking'
                        ? 'neutral'
                        : 'warning'
                  }
                >
                  {aiStatus === 'checking'
                    ? t.settings.statusChecking
                    : aiStatus === 'configured'
                      ? t.settings.statusConfigured
                      : aiStatus === 'unconfigured'
                        ? t.settings.statusNotConfigured
                        : t.settings.statusUnavailable}
                </Badge>
              </div>
              <CardTitle>{t.settings.aiCardTitle}</CardTitle>
              <CardDescription>
                {aiStatus === 'unconfigured'
                  ? t.settings.aiNotConfiguredHint
                  : aiStatus === 'unavailable'
                    ? t.settings.aiStatusUnavailableHint
                    : t.settings.aiCardBody}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      )}

      {activeTab === 'design' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>{t.designSystem.title}</CardTitle>
            <CardDescription>{t.designSystem.subtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="teal"
              onClick={() => onNavigate('design-system')}
              endIcon={
                <ArrowRight
                  className={`h-4 w-4 ${dir === 'rtl' ? 'scale-x-[-1]' : ''}`}
                  aria-hidden="true"
                />
              }
            >
              {t.settings.viewTokensAction}
            </Button>
          </CardContent>
        </Card>
      )}

      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title={t.settings.resetModalTitle}
        description={t.settings.resetModalBody}
        closeLabel={t.common.close}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setResetModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetPreferences();
                setResetModalOpen(false);
                notifySaved();
              }}
            >
              {t.common.reset}
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">{t.settings.resetModalBody}</p>
      </Modal>
    </div>
  );
}
