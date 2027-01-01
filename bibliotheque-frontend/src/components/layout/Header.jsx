import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ExternalLink,
  Activity,
  RefreshCw,
  Home,
  BookMarked,
  Users,
  Mail,
  Info,
  Languages,
  LogIn,
} from 'lucide-react';
import { HEALTH_URL, SWAGGER_URL } from '../../api/apiConfig';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import latinLogo from '../../assets/Latin Logo SAFHA.png';
import arabicLogo from '../../assets/Arabic Logo SAFHA.png';

export default function Header() {
  const { lang, toggleLang, t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [serverStatus, setServerStatus] = useState('checking'); // 'online' | 'offline' | 'checking'
  const [checking, setChecking] = useState(false);
  const location = useLocation();

  const checkHealth = async () => {
    setChecking(true);
    try {
      const response = await fetch(HEALTH_URL);
      if (response.ok) {
        setServerStatus('online');
      } else {
        setServerStatus('offline');
      }
    } catch {
      setServerStatus('offline');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const navLinks = [
    { to: '/', label: t('nav.accueil'), icon: Home, isHome: true },
    { to: '/livres', label: t('nav.livres'), icon: BookMarked },
    { to: '/auteurs', label: t('nav.auteurs'), icon: Users },
    { to: '/contact', label: t('nav.contact'), icon: Mail },
    { to: '/apropos', label: t('nav.apropos'), icon: Info },
  ];

  const checkIsActive = (item) => {
    if (item.isHome) {
      return (
        location.pathname === '/' ||
        location.pathname === '/dashboard' ||
        location.pathname === '/categories' ||
        location.pathname === '/tags' ||
        location.pathname === '/emprunts' ||
        location.pathname === '/achats'
      );
    }
    return location.pathname.startsWith(item.to);
  };

  return (
    <header className="app-header">
      {/* Logo SAFHA / صفحة */}
      <Link to="/" className="header-brand clickable" title={t('homeTooltip')}>
        <img
          src={lang === 'ar' ? arabicLogo : latinLogo}
          alt={lang === 'ar' ? 'صفحة' : 'SAFHA'}
          className="header-logo-img"
        />
      </Link>

      {/* Barre de Navigation Supérieure (Top Navbar) */}
      <nav className="header-navbar">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const isActive = checkIsActive(item);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`header-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} />
              <span>{item.label}</span>
              {isActive && <span className="nav-active-indicator" />}
            </NavLink>
          );
        })}
      </nav>

      {/* Actions à droite : Langue FR/AR, Statut Serveur & Documentation Swagger */}
      <div className="header-actions">
        {/* Bouton de changement de langue FR <-> AR */}
        <button
          type="button"
          className="lang-switch-btn"
          onClick={toggleLang}
          title={t('langSwitchTitle')}
          aria-label={t('langSwitchTitle')}
        >
          <Languages size={15} />
          <span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
        </button>

        {/* Badge d'état du serveur */}
        <div
          className={`server-status-badge status-${serverStatus}`}
          title={t('server.refreshTooltip')}
          onClick={checkHealth}
          role="button"
          tabIndex={0}
        >
          <span className="status-dot"></span>
          <span className="status-label">
            {serverStatus === 'online' && t('server.online')}
            {serverStatus === 'offline' && t('server.offline')}
            {serverStatus === 'checking' && t('server.checking')}
          </span>
          <RefreshCw
            size={13}
            className={`refresh-icon ${checking ? 'spinning' : ''}`}
          />
        </div>

        {/* Bouton Swagger */}
        <a
          href={SWAGGER_URL}
          target="_blank"
          rel="noreferrer"
          className="swagger-btn"
          title={t('swaggerTooltip')}
        >
          <Activity size={16} />
          <span>{t('swagger')}</span>
          <ExternalLink size={14} />
        </a>

        {/* Profil / Connexion */}
        {isAuthenticated ? (
          <Link to="/profile" className="header-profile-btn" title={user?.email}>
            <span className="header-profile-avatar">
              {(user?.nom || user?.email || 'U').slice(0, 1).toUpperCase()}
            </span>
            <span className="header-profile-name">{user?.nom}</span>
          </Link>
        ) : (
          <Link to="/login" className="header-auth-btn">
            <LogIn size={15} />
            <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Connexion'}</span>
          </Link>
        )}
      </div>
    </header>
  );
}
