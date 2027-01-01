import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import latinLogo from '../../assets/Latin Logo SAFHA.png';
import arabicLogo from '../../assets/Arabic Logo SAFHA.png';

export default function Footer() {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const year = 2027;

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <Link to="/" className="footer-brand" title={isAr ? 'صفحة' : 'SAFHA'}>
          <img
            src={isAr ? arabicLogo : latinLogo}
            alt={isAr ? 'صفحة' : 'SAFHA'}
            className="footer-logo-img"
          />
        </Link>

        <div className="footer-right">
          <span>© {year} {isAr ? 'صفحة' : 'SAFHA'}</span>
          <span className="footer-sep">•</span>
          <Link to="/apropos" className="footer-link">
            {isAr ? 'حول المشروع' : 'À propos'}
          </Link>
        </div>
      </div>
    </footer>
  );
}
