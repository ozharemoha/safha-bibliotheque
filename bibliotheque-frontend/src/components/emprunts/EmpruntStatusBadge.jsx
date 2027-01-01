import React from 'react';
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function EmpruntStatusBadge({ emprunt }) {
  const { t } = useLanguage();

  if (emprunt.statut === 'RENDU') {
    return (
      <span className="status-pill status-pill-rendu">
        <CheckCircle2 size={13} />
        <span>{t('emprunts.returned').replace(/s$/, '') === 'Rendu' ? 'Rendu' : t('emprunts.returned')}</span>
      </span>
    );
  }

  const isLate =
    emprunt.statut === 'EN_COURS' &&
    new Date() > new Date(emprunt.dateRetourPrevue);

  if (isLate) {
    return (
      <span className="status-pill status-pill-retard">
        <AlertTriangle size={13} />
        <span>{t('emprunts.overdue')}</span>
      </span>
    );
  }

  return (
    <span className="status-pill status-pill-encours">
      <Clock size={13} />
      <span>{t('emprunts.ongoing')}</span>
    </span>
  );
}
