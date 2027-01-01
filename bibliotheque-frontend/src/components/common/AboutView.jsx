import React from 'react';
import { Info, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AboutView() {
  const { t } = useLanguage();

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <Info size={24} className="section-title-icon" />
            {t('about.title')}
          </h2>
          <p className="section-subtitle">{t('about.subtitle')}</p>
        </div>
      </div>

      <div className="about-grid">
        <div className="card">
          <h3 className="card-title mb-2">
            <BookOpen size={20} className="text-primary inline-mr" />{' '}
            {t('about.presentationTitle')}
          </h3>
          <p className="text-muted leading-relaxed">
            {t('about.presentationText')}
          </p>
        </div>

        <div className="card">
          <h3 className="card-title mb-2">
            <Layers size={20} className="text-primary inline-mr" />{' '}
            {t('about.techTitle')}
          </h3>
          <ul className="tech-list">
            <li>
              <strong>Frontend :</strong> React 19, Vite, Lucide Icons, Modern CSS3
            </li>
            <li>
              <strong>Backend :</strong> Node.js, Express 4.21, CORS, Swagger UI
            </li>
            <li>
              <strong>Persistance :</strong> SQLite via Prisma Client & Migrations
            </li>
          </ul>
        </div>
      </div>

      <div className="card mt-3">
        <h3 className="card-title mb-3">
          <CheckCircle2 size={20} className="text-success inline-mr" />{' '}
          {t('about.modulesTitle')}
        </h3>
        <div className="tp-modules-grid">
          <div className="tp-module-pill active">
            <span className="dot dot-success"></span>
            <div>
              <strong>{t('about.part1')}</strong>
              <p className="text-sm text-muted">{t('about.part1Desc')}</p>
            </div>
          </div>
          <div className="tp-module-pill active">
            <span className="dot dot-success"></span>
            <div>
              <strong>{t('about.part2')}</strong>
              <p className="text-sm text-muted">{t('about.part2Desc')}</p>
            </div>
          </div>
          <div className="tp-module-pill active">
            <span className="dot dot-success"></span>
            <div>
              <strong>{t('about.part3')}</strong>
              <p className="text-sm text-muted">{t('about.part3Desc')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
