import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Compass } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function NotFound404() {
  const { t } = useLanguage();
  const location = useLocation();
  const pagePath = location.pathname;

  return (
    <div className="error-404-wrapper">
      <div className="error-404-card">
        <div className="error-badge">
          <AlertTriangle size={15} />
          <span>{t('notFound.badge')}</span>
        </div>

        <div className="error-code-container">
          <span className="error-code-number">4</span>
          <div className="error-code-icon-circle">
            <Compass size={44} className="spinning-slow" />
          </div>
          <span className="error-code-number">4</span>
        </div>

        <h2 className="error-title">{t('notFound.title', { path: pagePath })}</h2>

        <p className="error-description">
          {t('notFound.desc', { path: pagePath })}
        </p>

        <div className="error-info-box">
          <p className="error-info-text">💡 {t('notFound.info')}</p>
        </div>

        <div className="error-actions">
          <Link to="/" className="btn btn-primary btn-lg">
            <ArrowLeft size={18} className="rtl-flip" />
            <span>{t('notFound.backHome')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
