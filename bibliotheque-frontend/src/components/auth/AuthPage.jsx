import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Languages } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { useToast } from '../ui/Toast';
import authBgVideo from '../../assets/auth-bg.mp4';
import latinLogo from '../../assets/Latin Logo SAFHA.png';
import arabicLogo from '../../assets/Arabic Logo SAFHA.png';

export default function AuthPage({ initialMode = 'signup' }) {
  const [mode, setMode] = useState(initialMode); // 'signup' | 'login'
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const { login, register } = useAuth();
  const { lang, toggleLang } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isSignup = mode === 'signup';
  const fromPath = location.state?.from?.pathname || '/dashboard';

  const copy =
    lang === 'ar'
      ? {
          signupTitle: 'إنشاء حساب',
          loginTitle: 'مرحباً بعودتك',
          namePlaceholder: 'الاسم الكامل',
          emailPlaceholder: 'اسم المستخدم أو البريد الإلكتروني',
          passwordPlaceholder: 'كلمة المرور',
          demoHint: 'حساب تجريبي: admin / admin',
          signupBtn: 'إنشاء الحساب',
          loginBtn: 'تسجيل الدخول',
          haveAccount: 'لديك حساب بالفعل؟',
          loginLink: 'تسجيل الدخول',
          noAccount: 'ليس لديك حساب؟',
          signupLink: 'إنشاء حساب',
          termsPrefix: 'بإنشائك لحساب فأنت توافق على',
          terms: 'شروط الاستخدام',
          and: 'و',
          privacy: 'سياسة الخصوصية',
          welcomeBack: 'مرحباً بك مجدداً!',
          accountCreated: 'تم إنشاء حسابك بنجاح!',
          orAccess: 'أو تصفح',
          guestLink: 'العودة إلى الرئيسية',
          langLabel: 'Français',
        }
      : {
          signupTitle: 'Créer un compte',
          loginTitle: 'Bon retour',
          namePlaceholder: 'Nom complet',
          emailPlaceholder: 'Identifiant ou email',
          passwordPlaceholder: 'Mot de passe',
          demoHint: 'Accès démo : admin / admin',
          signupBtn: 'Créer mon compte',
          loginBtn: 'Se connecter',
          haveAccount: 'Vous avez déjà un compte ?',
          loginLink: 'Se connecter',
          noAccount: "Vous n'avez pas encore de compte ?",
          signupLink: "S'inscrire",
          termsPrefix: 'En créant un compte, vous acceptez les',
          terms: "Conditions d'utilisation",
          and: 'et la',
          privacy: 'Politique de confidentialité',
          welcomeBack: 'Connexion réussie !',
          accountCreated: 'Compte créé avec succès !',
          orAccess: 'ou continuer sur',
          guestLink: 'Retour à SAFHA',
          langLabel: 'العربية',
        };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (isSignup) {
        await register({
          nom: nom.trim() || email.split('@')[0],
          email,
          password,
        });
        showToast(copy.accountCreated, 'success');
      } else {
        await login({ email, password });
        showToast(copy.welcomeBack, 'success');
      }
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError(null);
  };

  return (
    <div className="auth-screen-bg">
      {/* Vidéo de fond légère */}
      <video
        className="auth-bg-video"
        src={authBgVideo}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      />
      <div className="auth-bg-overlay" aria-hidden="true" />

      <button
        type="button"
        className="auth-lang-float"
        onClick={toggleLang}
        aria-label="Toggle language"
      >
        <Languages size={15} />
        <span>{copy.langLabel}</span>
      </button>

      {/* Carte Formulaire centrée */}
      <div className="auth-card-panel auth-card-floating">
          <div className="auth-card-inner">
            {/* Brand Logo */}
            <Link to="/" className="auth-brand" title={lang === 'ar' ? 'صفحة' : 'SAFHA'}>
              <img
                src={lang === 'ar' ? arabicLogo : latinLogo}
                alt={lang === 'ar' ? 'صفحة' : 'SAFHA'}
                className="auth-logo-img"
              />
            </Link>

            <h1 className="auth-title">
              {isSignup ? copy.signupTitle : copy.loginTitle}
            </h1>

            {error && <div className="alert alert-error auth-alert">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              {isSignup && (
                <div className="auth-input-group">
                  <input
                    type="text"
                    className="auth-input"
                    placeholder={copy.namePlaceholder}
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    disabled={submitting}
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div className="auth-input-group">
                <input
                  type={isSignup ? 'email' : 'text'}
                  className="auth-input"
                  placeholder={copy.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  autoComplete={isSignup ? 'email' : 'username'}
                  required
                />
              </div>

              <div className="auth-input-group auth-password-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder={copy.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  minLength={isSignup ? 6 : 1}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 size={18} className="spinning" />
                ) : (
                  <span>{isSignup ? copy.signupBtn : copy.loginBtn}</span>
                )}
              </button>
            </form>

            {!isSignup && (
              <p className="auth-demo-hint">{copy.demoHint}</p>
            )}

            <p className="auth-terms">
              {copy.termsPrefix}{' '}
              <span className="auth-terms-link">{copy.terms}</span> {copy.and}{' '}
              <span className="auth-terms-link">{copy.privacy}</span>.
            </p>

            <div className="auth-switch-row">
              {isSignup ? (
                <span>
                  {copy.haveAccount}{' '}
                  <button
                    type="button"
                    className="auth-switch-btn"
                    onClick={() => switchMode('login')}
                  >
                    {copy.loginLink}
                  </button>
                </span>
              ) : (
                <span>
                  {copy.noAccount}{' '}
                  <button
                    type="button"
                    className="auth-switch-btn"
                    onClick={() => switchMode('signup')}
                  >
                    {copy.signupLink}
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>
    </div>
  );
}
