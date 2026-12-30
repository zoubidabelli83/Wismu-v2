import type { AuthErrorCode, PasswordStrengthLevel, ProfessionalRole } from '../types/auth.ts';
import type { Language } from '../types/navigation.ts';

export interface AuthTranslations {
  layout: {
    backToHome: string;
    brandCaption: string;
    phaseNotice: string;
    orDivider: string;
    imageAlt: string;
    previewLinksLabel: string;
  };
  fields: {
    fullName: string;
    fullNamePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    newPassword: string;
    newPasswordPlaceholder: string;
    confirmPassword: string;
    confirmPasswordPlaceholder: string;
    country: string;
    countryPlaceholder: string;
    preferredLanguage: string;
    professionalRole: string;
    rolePlaceholder: string;
    showPassword: string;
    hidePassword: string;
    termsPrefix: string;
    termsLink: string;
    termsMiddle: string;
    privacyLink: string;
    termsSuffix: string;
  };
  roles: Record<ProfessionalRole, string>;
  strength: {
    label: string;
    levels: Record<PasswordStrengthLevel, string>;
    reqMinLength: string;
    reqCase: string;
    reqNumber: string;
    reqSymbol: string;
  };
  validation: {
    fullNameRequired: string;
    emailRequired: string;
    emailInvalid: string;
    passwordRequired: string;
    passwordWeak: string;
    confirmPasswordRequired: string;
    passwordMismatch: string;
    countryRequired: string;
    roleRequired: string;
    termsRequired: string;
  };
  errors: Record<AuthErrorCode, { title: string; message: string }>;
  google: {
    label: string;
    loading: string;
  };
  signIn: {
    title: string;
    subtitle: string;
    submit: string;
    submitting: string;
    forgotLink: string;
    noAccount: string;
    createLink: string;
  };
  createAccount: {
    title: string;
    subtitle: string;
    submit: string;
    submitting: string;
    hasAccount: string;
    signInLink: string;
    privacyNote: string;
  };
  forgotPassword: {
    title: string;
    subtitle: string;
    submit: string;
    submitting: string;
    backToSignIn: string;
    resetPreviewLink: string;
  };
  resetPassword: {
    title: string;
    subtitle: string;
    submit: string;
    submitting: string;
    missingTokenTitle: string;
    missingTokenBody: string;
    backToSignIn: string;
    requestNewLink: string;
  };
  verifyEmail: {
    title: string;
    subtitle: string;
    statusTitle: string;
    statusBody: string;
    stepsHeading: string;
    steps: string[];
    resendButton: string;
    resending: string;
    backToSignIn: string;
    createAccount: string;
  };
  authError: {
    kicker: string;
    codeLabel: string;
    returnSignIn: string;
    createAccount: string;
    backHome: string;
    previewNote: string;
  };
}

export const AUTH_TRANSLATIONS: Record<Language, AuthTranslations> = {
  en: {
    layout: {
      backToHome: 'Back to Home',
      brandCaption:
        'An institutional environment uniting instructional design, responsible AI-assisted development, and educator growth.',
      phaseNotice: 'Protected by Firebase Authentication and isolated PostgreSQL records.',
      orDivider: 'or continue with email',
      imageAlt: 'Minimalist contemporary university research library and instructional design studio',
      previewLinksLabel: 'Authentication views:',
    },
    fields: {
      fullName: 'Full name',
      fullNamePlaceholder: 'e.g., Dr. Nadia Benali',
      email: 'Email address',
      emailPlaceholder: 'name@institution.edu',
      password: 'Password',
      passwordPlaceholder: 'Enter your password',
      newPassword: 'New password',
      newPasswordPlaceholder: 'Create a strong password',
      confirmPassword: 'Confirm password',
      confirmPasswordPlaceholder: 'Re-enter your password',
      country: 'Country',
      countryPlaceholder: 'Select your country',
      preferredLanguage: 'Preferred interface language',
      professionalRole: 'Professional role',
      rolePlaceholder: 'Select your professional role',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      termsPrefix: 'I agree to the ',
      termsLink: 'Terms of Service',
      termsMiddle: ' and ',
      privacyLink: 'Privacy Policy',
      termsSuffix: '.',
    },
    roles: {
      university_lecturer: 'University Lecturer',
      school_teacher: 'School Teacher',
      corporate_trainer: 'Corporate Trainer',
      instructional_designer: 'Instructional Designer',
      elearning_developer: 'E-learning Developer',
      consultant: 'Consultant',
      entrepreneur: 'Entrepreneur',
      student: 'Student',
      other: 'Other',
    },
    strength: {
      label: 'Password strength',
      levels: {
        empty: 'Not entered',
        weak: 'Weak',
        fair: 'Fair',
        good: 'Good',
        strong: 'Strong',
      },
      reqMinLength: 'At least 8 characters',
      reqCase: 'Uppercase & lowercase letters',
      reqNumber: 'At least one number',
      reqSymbol: 'At least one symbol',
    },
    validation: {
      fullNameRequired: 'Please enter your full name.',
      emailRequired: 'Please enter your email address.',
      emailInvalid: 'Please enter a valid email address.',
      passwordRequired: 'Please enter a password.',
      passwordWeak: 'Please use at least 8 characters with a mix of character types.',
      confirmPasswordRequired: 'Please confirm your password.',
      passwordMismatch: 'Passwords do not match.',
      countryRequired: 'Please select your country.',
      roleRequired: 'Please select your professional role.',
      termsRequired: 'You must accept the Terms of Service and Privacy Policy to continue.',
    },
    errors: {
      'auth/not-configured': {
        title: 'Authentication not yet connected',
        message:
          'Your input passed validation, but Firebase Authentication is scheduled for the backend integration phase. No account was created and no password was stored.',
      },
      'auth/invalid-credentials': {
        title: 'Unable to sign in',
        message: 'The email address or password provided could not be verified.',
      },
      'auth/email-already-in-use': {
        title: 'Account already exists',
        message: 'An account is already registered with this email address.',
      },
      'auth/popup-blocked': {
        title: 'Sign-in window blocked',
        message: 'Please allow pop-ups in your browser to continue with Google sign-in.',
      },
      'auth/popup-closed': {
        title: 'Sign-in cancelled',
        message: 'The Google sign-in window was closed before finishing. Please try again.',
      },
      'auth/invalid-action-code': {
        title: 'Invalid or expired link',
        message: 'This verification or password reset link is no longer valid. Please request a new link.',
      },
      'auth/operation-not-allowed': {
        title: 'Sign-in method not enabled',
        message:
          'This sign-in provider is not yet enabled in the Firebase project settings. Please contact the administrator or try another sign-in option.',
      },
      'auth/unauthorized-domain': {
        title: 'Domain not authorized',
        message:
          'This domain is not authorized in Firebase Authentication settings. Add this domain to Firebase Console → Authentication → Settings → Authorized domains and try again.',
      },
      'auth/too-many-requests': {
        title: 'Too many attempts',
        message: 'Access to this account has been temporarily paused due to repeated requests. Please wait and try again.',
      },
      'auth/network-request-failed': {
        title: 'Connection error',
        message: 'A network error interrupted the authentication request. Please try again.',
      },
      'auth/account-exists-with-different-credential': {
        title: 'Account uses another sign-in method',
        message:
          'An account already exists with this email using a different sign-in method. Please sign in with your original method.',
      },
      'auth/credential-already-in-use': {
        title: 'Account already linked',
        message: 'This Google account is already linked to another user account.',
      },
      'auth/web-storage-unsupported': {
        title: 'Browser storage unavailable',
        message:
          'This browser or embedded view is blocking storage needed for sign-in. Open the app in a standard tab or enable cookies/storage and try again.',
      },
      'auth/internal-error': {
        title: 'Sign-in service error',
        message:
          'The authentication provider returned an internal error. Verify OAuth/API-key settings or try again in a standard browser tab.',
      },
      'auth/invalid-api-key': {
        title: 'Authentication configuration error',
        message: 'The Firebase API configuration was rejected. Please contact the administrator.',
      },
      'auth/app-not-authorized': {
        title: 'Application not authorized',
        message: 'This application is not authorized to use Firebase Authentication with the current configuration.',
      },
      'auth/missing-initial-state': {
        title: 'Sign-in session interrupted',
        message:
          'Your browser cleared the sign-in session state before finishing. Please try again in a standard browser tab.',
      },
      'auth/unknown': {
        title: 'Authentication error',
        message: 'An unexpected error occurred during authentication. Please try again or return to Sign In.',
      },
    },
    google: {
      label: 'Continue with Google',
      loading: 'Connecting…',
    },
    signIn: {
      title: 'Sign in to WISMU',
      subtitle: 'Access your learning design projects and studio workspace.',
      submit: 'Sign In',
      submitting: 'Validating…',
      forgotLink: 'Forgot password?',
      noAccount: 'New to WISMU?',
      createLink: 'Create account',
    },
    createAccount: {
      title: 'Create your WISMU account',
      subtitle: 'Prepare your educator profile before launching your first learning project.',
      submit: 'Create Account',
      submitting: 'Validating…',
      hasAccount: 'Already have an account?',
      signInLink: 'Sign in',
      privacyNote: 'Passwords are verified securely by Firebase Authentication and never stored in browser storage.',
    },
    forgotPassword: {
      title: 'Forgot your password?',
      subtitle: 'Enter the email address associated with your account to request a reset link.',
      submit: 'Send Reset Link',
      submitting: 'Validating…',
      backToSignIn: 'Back to Sign In',
      resetPreviewLink: 'Preview Reset Password view',
    },
    resetPassword: {
      title: 'Reset your password',
      subtitle: 'Choose a strong new password for your WISMU account.',
      submit: 'Update Password',
      submitting: 'Validating…',
      missingTokenTitle: 'No active reset link detected',
      missingTokenBody:
        'A verified reset token from Firebase Authentication is required to change a password. You can still inspect the form validation and password strength controls below.',
      backToSignIn: 'Back to Sign In',
      requestNewLink: 'Request a new reset link',
    },
    verifyEmail: {
      title: 'Verify your email address',
      subtitle: 'Confirm ownership of your email address to activate your WISMU account.',
      statusTitle: 'No authenticated session active',
      statusBody:
        'Email verification status will load from Firebase Authentication once the backend phase is connected.',
      stepsHeading: 'How verification will work',
      steps: [
        'Register using your institutional or personal email address.',
        'Open the verification link sent by the authentication service.',
        'Return to WISMU and sign in to access your isolated PostgreSQL workspace.',
      ],
      resendButton: 'Resend Verification Email',
      resending: 'Checking…',
      backToSignIn: 'Back to Sign In',
      createAccount: 'Create Account',
    },
    authError: {
      kicker: 'Authentication Error',
      codeLabel: 'Reference code',
      returnSignIn: 'Return to Sign In',
      createAccount: 'Create Account',
      backHome: 'Back to Home',
      previewNote: 'This route handles authentication errors when Firebase Authentication is connected.',
    },
  },
  fr: {
    layout: {
      backToHome: 'Retour à l’accueil',
      brandCaption:
        'Un environnement institutionnel réunissant ingénierie pédagogique, développement assisté par IA responsable et évolution des enseignants.',
      phaseNotice: 'Protégé par Firebase Authentication et des données PostgreSQL isolées.',
      orDivider: 'ou continuer avec votre e-mail',
      imageAlt: 'Bibliothèque universitaire contemporaine et studio d’ingénierie pédagogique',
      previewLinksLabel: 'Vues d’authentification :',
    },
    fields: {
      fullName: 'Nom complet',
      fullNamePlaceholder: 'ex. Dr Nadia Benali',
      email: 'Adresse e-mail',
      emailPlaceholder: 'nom@institution.edu',
      password: 'Mot de passe',
      passwordPlaceholder: 'Saisissez votre mot de passe',
      newPassword: 'Nouveau mot de passe',
      newPasswordPlaceholder: 'Créez un mot de passe robuste',
      confirmPassword: 'Confirmer le mot de passe',
      confirmPasswordPlaceholder: 'Saisissez à nouveau le mot de passe',
      country: 'Pays',
      countryPlaceholder: 'Sélectionnez votre pays',
      preferredLanguage: 'Langue préférée de l’interface',
      professionalRole: 'Rôle professionnel',
      rolePlaceholder: 'Sélectionnez votre rôle',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      termsPrefix: 'J’accepte les ',
      termsLink: 'Conditions d’utilisation',
      termsMiddle: ' et la ',
      privacyLink: 'Politique de confidentialité',
      termsSuffix: '.',
    },
    roles: {
      university_lecturer: 'Enseignant-chercheur / Maître de conférences',
      school_teacher: 'Enseignant du primaire / secondaire',
      corporate_trainer: 'Formateur en entreprise',
      instructional_designer: 'Ingénieur / Concepteur pédagogique',
      elearning_developer: 'Développeur e-learning',
      consultant: 'Consultant',
      entrepreneur: 'Entrepreneur',
      student: 'Étudiant',
      other: 'Autre',
    },
    strength: {
      label: 'Robustesse du mot de passe',
      levels: {
        empty: 'Non saisi',
        weak: 'Faible',
        fair: 'Moyen',
        good: 'Bon',
        strong: 'Fort',
      },
      reqMinLength: 'Au moins 8 caractères',
      reqCase: 'Majuscules et minuscules',
      reqNumber: 'Au moins un chiffre',
      reqSymbol: 'Au moins un symbole',
    },
    validation: {
      fullNameRequired: 'Veuillez saisir votre nom complet.',
      emailRequired: 'Veuillez saisir votre adresse e-mail.',
      emailInvalid: 'Veuillez saisir une adresse e-mail valide.',
      passwordRequired: 'Veuillez saisir un mot de passe.',
      passwordWeak: 'Utilisez au moins 8 caractères combinant plusieurs types de caractères.',
      confirmPasswordRequired: 'Veuillez confirmer votre mot de passe.',
      passwordMismatch: 'Les mots de passe ne correspondent pas.',
      countryRequired: 'Veuillez sélectionner votre pays.',
      roleRequired: 'Veuillez sélectionner votre rôle professionnel.',
      termsRequired: 'Vous devez accepter les Conditions d’utilisation et la Politique de confidentialité.',
    },
    errors: {
      'auth/not-configured': {
        title: 'Authentification non encore connectée',
        message:
          'Votre saisie est valide, mais Firebase Authentication sera intégré dans la phase backend. Aucun compte n’a été créé et aucun mot de passe n’a été enregistré.',
      },
      'auth/invalid-credentials': {
        title: 'Connexion impossible',
        message: 'L’adresse e-mail ou le mot de passe n’a pas pu être vérifié.',
      },
      'auth/email-already-in-use': {
        title: 'Compte déjà existant',
        message: 'Un compte est déjà associé à cette adresse e-mail.',
      },
      'auth/popup-blocked': {
        title: 'Fenêtre de connexion bloquée',
        message: 'Autorisez les fenêtres contextuelles pour continuer avec Google.',
      },
      'auth/popup-closed': {
        title: 'Connexion annulée',
        message: 'La fenêtre de connexion Google a été fermée avant la fin. Veuillez réessayer.',
      },
      'auth/invalid-action-code': {
        title: 'Lien invalide ou expiré',
        message: 'Ce lien de vérification ou de réinitialisation n’est plus valide.',
      },
      'auth/operation-not-allowed': {
        title: 'Méthode de connexion désactivée',
        message:
          'Ce fournisseur n’est pas encore activé dans les paramètres Firebase. Veuillez réessayer plus tard ou utiliser une autre méthode.',
      },
      'auth/unauthorized-domain': {
        title: 'Domaine non autorisé',
        message:
          'Ce domaine n’est pas autorisé dans Firebase Authentication. Ajoutez-le dans la console Firebase → Authentication → Paramètres → Domaines autorisés.',
      },
      'auth/too-many-requests': {
        title: 'Trop de tentatives',
        message: 'Veuillez patienter quelques instants avant de réessayer.',
      },
      'auth/network-request-failed': {
        title: 'Erreur de connexion',
        message: 'Une erreur réseau a interrompu la demande. Veuillez réessayer.',
      },
      'auth/account-exists-with-different-credential': {
        title: 'Compte lié à une autre méthode',
        message:
          'Un compte existe déjà avec cette adresse e-mail via une autre méthode de connexion. Utilisez votre méthode initiale.',
      },
      'auth/credential-already-in-use': {
        title: 'Compte déjà associé',
        message: 'Ce compte Google est déjà associé à un autre compte utilisateur.',
      },
      'auth/web-storage-unsupported': {
        title: 'Stockage du navigateur indisponible',
        message:
          'Ce navigateur ou cet affichage intégré bloque le stockage requis pour la connexion. Ouvrez l’application dans un onglet standard et réessayez.',
      },
      'auth/internal-error': {
        title: 'Erreur du service de connexion',
        message:
          'Le fournisseur d’authentification a renvoyé une erreur interne. Vérifiez la configuration OAuth/clé API ou réessayez dans un onglet standard.',
      },
      'auth/invalid-api-key': {
        title: 'Erreur de configuration',
        message: 'La configuration API Firebase a été refusée. Veuillez contacter l’administrateur.',
      },
      'auth/app-not-authorized': {
        title: 'Application non autorisée',
        message: 'Cette application n’est pas autorisée à utiliser Firebase Authentication avec la configuration actuelle.',
      },
      'auth/missing-initial-state': {
        title: 'Session de connexion interrompue',
        message:
          'Le navigateur a effacé l’état de la session avant la fin. Veuillez réessayer dans un onglet standard.',
      },
      'auth/unknown': {
        title: 'Erreur d’authentification',
        message: 'Une erreur inattendue est survenue. Veuillez réessayer.',
      },
    },
    google: {
      label: 'Continuer avec Google',
      loading: 'Connexion…',
    },
    signIn: {
      title: 'Se connecter à WISMU',
      subtitle: 'Accédez à vos projets pédagogiques et à vos studios.',
      submit: 'Se connecter',
      submitting: 'Validation…',
      forgotLink: 'Mot de passe oublié ?',
      noAccount: 'Nouveau sur WISMU ?',
      createLink: 'Créer un compte',
    },
    createAccount: {
      title: 'Créer un compte WISMU',
      subtitle: 'Préparez votre profil avant de démarrer votre premier projet pédagogique.',
      submit: 'Créer un compte',
      submitting: 'Validation…',
      hasAccount: 'Vous avez déjà un compte ?',
      signInLink: 'Se connecter',
      privacyNote: 'Les mots de passe sont gérés par Firebase Authentication et ne sont jamais stockés dans le navigateur.',
    },
    forgotPassword: {
      title: 'Mot de passe oublié ?',
      subtitle: 'Saisissez votre adresse e-mail pour demander un lien de réinitialisation.',
      submit: 'Envoyer le lien',
      submitting: 'Validation…',
      backToSignIn: 'Retour à la connexion',
      resetPreviewLink: 'Aperçu de la vue Réinitialiser le mot de passe',
    },
    resetPassword: {
      title: 'Réinitialiser le mot de passe',
      subtitle: 'Choisissez un nouveau mot de passe robuste pour votre compte WISMU.',
      submit: 'Mettre à jour',
      submitting: 'Validation…',
      missingTokenTitle: 'Aucun lien de réinitialisation actif',
      missingTokenBody:
        'Un jeton vérifié par Firebase Authentication est requis pour modifier un mot de passe. Vous pouvez toutefois tester la validation ci-dessous.',
      backToSignIn: 'Retour à la connexion',
      requestNewLink: 'Demander un nouveau lien',
    },
    verifyEmail: {
      title: 'Vérifiez votre adresse e-mail',
      subtitle: 'Confirmez votre adresse e-mail pour activer votre compte WISMU.',
      statusTitle: 'Aucune session authentifiée active',
      statusBody:
        'Le statut de vérification proviendra de Firebase Authentication une fois le backend connecté.',
      stepsHeading: 'Déroulement prévu',
      steps: [
        'Inscrivez-vous avec votre adresse e-mail institutionnelle ou personnelle.',
        'Ouvrez le lien de vérification envoyé par le service d’authentification.',
        'Revenez sur WISMU pour accéder à votre espace PostgreSQL isolé.',
      ],
      resendButton: 'Renvoyer l’e-mail de vérification',
      resending: 'Vérification…',
      backToSignIn: 'Retour à la connexion',
      createAccount: 'Créer un compte',
    },
    authError: {
      kicker: 'Erreur d’authentification',
      codeLabel: 'Code de référence',
      returnSignIn: 'Retour à la connexion',
      createAccount: 'Créer un compte',
      backHome: 'Retour à l’accueil',
      previewNote: 'Cette vue gère les erreurs d’authentification lorsque Firebase Authentication est connecté.',
    },
  },
  ar: {
    layout: {
      backToHome: 'العودة إلى الرئيسية',
      brandCaption:
        'بيئة مؤسسية تجمع بين التصميم التعليمي والتطوير المسؤول المدعوم بالذكاء الاصطناعي وتطوير المعلّمين.',
      phaseNotice: 'محمي عبر Firebase Authentication وبيانات PostgreSQL معزولة لكل مستخدم.',
      orDivider: 'أو المتابعة عبر البريد الإلكتروني',
      imageAlt: 'مكتبة بحثية جامعية معاصرة واستوديو للتصميم التعليمي',
      previewLinksLabel: 'صفحات المصادقة:',
    },
    fields: {
      fullName: 'الاسم الكامل',
      fullNamePlaceholder: 'مثال: د. نادية بن علي',
      email: 'البريد الإلكتروني',
      emailPlaceholder: 'name@institution.edu',
      password: 'كلمة المرور',
      passwordPlaceholder: 'أدخل كلمة المرور',
      newPassword: 'كلمة المرور الجديدة',
      newPasswordPlaceholder: 'أنشئ كلمة مرور قوية',
      confirmPassword: 'تأكيد كلمة المرور',
      confirmPasswordPlaceholder: 'أعد إدخال كلمة المرور',
      country: 'الدولة',
      countryPlaceholder: 'اختر دولتك',
      preferredLanguage: 'لغة الواجهة المفضّلة',
      professionalRole: 'الدور المهني',
      rolePlaceholder: 'اختر دورك المهني',
      showPassword: 'إظهار كلمة المرور',
      hidePassword: 'إخفاء كلمة المرور',
      termsPrefix: 'أوافق على ',
      termsLink: 'شروط الاستخدام',
      termsMiddle: ' و',
      privacyLink: 'سياسة الخصوصية',
      termsSuffix: '.',
    },
    roles: {
      university_lecturer: 'محاضر جامعي',
      school_teacher: 'معلّم مدرسة',
      corporate_trainer: 'مدرّب مؤسسي',
      instructional_designer: 'مصمّم تعليمي',
      elearning_developer: 'مطوّر تعليم إلكتروني',
      consultant: 'مستشار',
      entrepreneur: 'رائد أعمال',
      student: 'طالب',
      other: 'أخرى',
    },
    strength: {
      label: 'قوة كلمة المرور',
      levels: {
        empty: 'لم تُدخل',
        weak: 'ضعيفة',
        fair: 'متوسطة',
        good: 'جيدة',
        strong: 'قوية',
      },
      reqMinLength: '8 أحرف على الأقل',
      reqCase: 'أحرف كبيرة وصغيرة',
      reqNumber: 'رقم واحد على الأقل',
      reqSymbol: 'رمز واحد على الأقل',
    },
    validation: {
      fullNameRequired: 'يرجى إدخال الاسم الكامل.',
      emailRequired: 'يرجى إدخال البريد الإلكتروني.',
      emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
      passwordRequired: 'يرجى إدخال كلمة المرور.',
      passwordWeak: 'يرجى استخدام 8 أحرف على الأقل بمزيج من أنواع الأحرف.',
      confirmPasswordRequired: 'يرجى تأكيد كلمة المرور.',
      passwordMismatch: 'كلمتا المرور غير متطابقتين.',
      countryRequired: 'يرجى اختيار الدولة.',
      roleRequired: 'يرجى اختيار الدور المهني.',
      termsRequired: 'يجب الموافقة على شروط الاستخدام وسياسة الخصوصية للمتابعة.',
    },
    errors: {
      'auth/not-configured': {
        title: 'المصادقة غير مرتبطة بعد',
        message:
          'اجتازت المدخلات التحقق بنجاح، ولكن ربط Firebase Authentication مجدول لمرحلة الخادم. لم يتم إنشاء أي حساب ولم تُحفظ أي كلمة مرور.',
      },
      'auth/invalid-credentials': {
        title: 'تعذّر تسجيل الدخول',
        message: 'تعذّر التحقق من البريد الإلكتروني أو كلمة المرور.',
      },
      'auth/email-already-in-use': {
        title: 'الحساب موجود مسبقاً',
        message: 'يوجد حساب مسجّل بهذا البريد الإلكتروني بالفعل.',
      },
      'auth/popup-blocked': {
        title: 'تم حظر نافذة تسجيل الدخول',
        message: 'يرجى السماح بالنوافذ المنبثقة للمتابعة عبر Google.',
      },
      'auth/popup-closed': {
        title: 'تم إلغاء تسجيل الدخول',
        message: 'تم إغلاق نافذة Google قبل إكمال تسجيل الدخول. يرجى المحاولة مرة أخرى.',
      },
      'auth/invalid-action-code': {
        title: 'الرابط غير صالح أو منتهي الصلاحية',
        message: 'انتهت صلاحية رابط التحقق أو إعادة التعيين. يرجى طلب رابط جديد.',
      },
      'auth/operation-not-allowed': {
        title: 'طريقة الدخول غير مفعّلة',
        message: 'لم يتم تفعيل مزوّد تسجيل الدخول هذا بعد في إعدادات Firebase. يرجى اختيار طريقة أخرى.',
      },
      'auth/unauthorized-domain': {
        title: 'النطاق غير مصرّح به',
        message:
          'هذا النطاق غير مضاف في إعدادات النطاقات المصرّح بها في Firebase Authentication. أضف النطاق من وحدة تحكم Firebase ثم أعد المحاولة.',
      },
      'auth/too-many-requests': {
        title: 'محاولات كثيرة جداً',
        message: 'تم إيقاف المحاولات مؤقتاً بسبب كثرة الطلبات. يرجى الانتظار والمحاولة مجدداً.',
      },
      'auth/network-request-failed': {
        title: 'خطأ في الاتصال',
        message: 'حدث خطأ في الشبكة أثناء الطلب. يرجى المحاولة مرة أخرى.',
      },
      'auth/account-exists-with-different-credential': {
        title: 'الحساب يستخدم طريقة دخول أخرى',
        message:
          'يوجد حساب بالفعل بهذا البريد الإلكتروني باستخدام طريقة تسجيل دخول مختلفة. يرجى تسجيل الدخول بالطريقة الأصلية.',
      },
      'auth/credential-already-in-use': {
        title: 'الحساب مرتبط بالفعل',
        message: 'حساب Google هذا مرتبط بالفعل بحساب مستخدم آخر.',
      },
      'auth/web-storage-unsupported': {
        title: 'تخزين المتصفح غير متاح',
        message:
          'يحظر هذا المتصفح أو العرض المدمج التخزين المطلوب لتسجيل الدخول. افتح التطبيق في علامة تبويب عادية وأعد المحاولة.',
      },
      'auth/internal-error': {
        title: 'خطأ في خدمة تسجيل الدخول',
        message:
          'أعاد مزود المصادقة خطأً داخلياً. تحقق من إعدادات OAuth ومفتاح API أو أعد المحاولة في علامة تبويب عادية.',
      },
      'auth/invalid-api-key': {
        title: 'خطأ في إعداد المصادقة',
        message: 'تم رفض إعداد واجهة Firebase API. يرجى التواصل مع المسؤول.',
      },
      'auth/app-not-authorized': {
        title: 'التطبيق غير مصرح به',
        message: 'هذا التطبيق غير مصرح له باستخدام Firebase Authentication بالإعدادات الحالية.',
      },
      'auth/missing-initial-state': {
        title: 'تمت مقاطعة جلسة الدخول',
        message:
          'قام المتصفح بمسح حالة جلسة الدخول قبل اكتمالها. يرجى المحاولة مجدداً في علامة تبويب عادية.',
      },
      'auth/unknown': {
        title: 'خطأ في المصادقة',
        message: 'حدث خطأ غير متوقع. يرجى المحاولة مجدداً.',
      },
    },
    google: {
      label: 'المتابعة باستخدام Google',
      loading: 'جارٍ الاتصال…',
    },
    signIn: {
      title: 'تسجيل الدخول إلى WISMU',
      subtitle: 'انتقل إلى مشاريعك التعليمية واستوديوهات التصميم.',
      submit: 'تسجيل الدخول',
      submitting: 'جارٍ التحقق…',
      forgotLink: 'هل نسيت كلمة المرور؟',
      noAccount: 'جديد في WISMU؟',
      createLink: 'إنشاء حساب',
    },
    createAccount: {
      title: 'إنشاء حساب WISMU',
      subtitle: 'أعدد ملفك الشخصي قبل إطلاق مشروعك التعليمي الأول.',
      submit: 'إنشاء حساب',
      submitting: 'جارٍ التحقق…',
      hasAccount: 'لديك حساب بالفعل؟',
      signInLink: 'تسجيل الدخول',
      privacyNote: 'يتم التحقق من كلمات المرور عبر Firebase Authentication ولا تُحفظ في المتصفح.',
    },
    forgotPassword: {
      title: 'نسيت كلمة المرور؟',
      subtitle: 'أدخل البريد الإلكتروني المرتبط بحسابك لطلب رابط إعادة التعيين.',
      submit: 'إرسال رابط إعادة التعيين',
      submitting: 'جارٍ التحقق…',
      backToSignIn: 'العودة لتسجيل الدخول',
      resetPreviewLink: 'معاينة صفحة إعادة تعيين كلمة المرور',
    },
    resetPassword: {
      title: 'إعادة تعيين كلمة المرور',
      subtitle: 'اختر كلمة مرور جديدة وقوية لحسابك في WISMU.',
      submit: 'تحديث كلمة المرور',
      submitting: 'جارٍ التحقق…',
      missingTokenTitle: 'لا يوجد رابط إعادة تعيين نشط',
      missingTokenBody:
        'يتطلب تغيير كلمة المرور رمزاً موثّقاً من Firebase Authentication. يمكنك اختبار التحقق ومؤشر القوة أدناه.',
      backToSignIn: 'العودة لتسجيل الدخول',
      requestNewLink: 'طلب رابط جديد',
    },
    verifyEmail: {
      title: 'التحقق من البريد الإلكتروني',
      subtitle: 'أكّد ملكية بريدك الإلكتروني لتفعيل حسابك في WISMU.',
      statusTitle: 'لا توجد جلسة موثّقة نشطة',
      statusBody:
        'سيُحمّل وضع التحقق من البريد الإلكتروني عبر Firebase Authentication بعد ربط الخادم.',
      stepsHeading: 'آلية التحقق المتوقعة',
      steps: [
        'التسجيل باستخدام بريدك المؤسسي أو الشخصي.',
        'فتح رابط التحقق المرسل عبر خدمة المصادقة.',
        'العودة إلى WISMU وتسجيل الدخول للوصول إلى مساحتك المعزولة في PostgreSQL.',
      ],
      resendButton: 'إعادة إرسال رسالة التحقق',
      resending: 'جارٍ التحقق…',
      backToSignIn: 'العودة لتسجيل الدخول',
      createAccount: 'إنشاء حساب',
    },
    authError: {
      kicker: 'خطأ في المصادقة',
      codeLabel: 'الرمز المرجعي',
      returnSignIn: 'العودة لتسجيل الدخول',
      createAccount: 'إنشاء حساب',
      backHome: 'العودة إلى الرئيسية',
      previewNote: 'تعرض هذه الصفحة أخطاء المصادقة عند ربط Firebase Authentication.',
    },
  },
};
