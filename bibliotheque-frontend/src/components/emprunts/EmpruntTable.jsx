import React, { useState } from 'react';
import { RotateCcw, BookOpen, Loader2 } from 'lucide-react';
import EmpruntStatusBadge from './EmpruntStatusBadge';
import { useLanguage } from '../../i18n/LanguageContext';

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=200';

export default function EmpruntTable({ emprunts, onRetour }) {
  const { t, lang } = useLanguage();
  const [returningId, setReturningId] = useState(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString(
      lang === 'ar' ? 'ar-MA' : 'fr-FR',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }
    );
  };

  const handleRetourClick = async (id) => {
    setReturningId(id);
    try {
      await onRetour(id);
    } finally {
      setReturningId(null);
    }
  };

  if (!emprunts || emprunts.length === 0) {
    return (
      <div className="state-box empty-box">
        <BookOpen size={40} className="text-muted" />
        <p>{t('emprunts.empty')}</p>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t('emprunts.colBook')}</th>
              <th>{t('emprunts.colBorrower')}</th>
              <th>{t('emprunts.colBorrowDate')}</th>
              <th>{t('emprunts.colDueDate')}</th>
              <th>{t('emprunts.colStatus')}</th>
              <th className="text-right">{t('emprunts.colAction')}</th>
            </tr>
          </thead>
          <tbody>
            {emprunts.map((emprunt) => {
              const isEnCours = emprunt.statut === 'EN_COURS';
              const isProcessing = returningId === emprunt.id;

              return (
                <tr key={emprunt.id}>
                  <td>
                    <div className="table-book-cell">
                      <img
                        src={emprunt.livre?.imageCouverture || FALLBACK_COVER}
                        alt={emprunt.livre?.titre || 'Livre'}
                        className="table-book-thumb"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_COVER;
                        }}
                      />
                      <div>
                        <strong className="table-book-title">
                          {emprunt.livre?.titre || `Livre #${emprunt.livreId}`}
                        </strong>
                        {emprunt.livre?.isbn && (
                          <span className="table-subtext">
                            ISBN {emprunt.livre.isbn}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-person-cell">
                      <strong>{emprunt.nomEmprunteur}</strong>
                      <span className="table-subtext">
                        {emprunt.emailEmprunteur}
                      </span>
                    </div>
                  </td>
                  <td>{formatDate(emprunt.dateEmprunt)}</td>
                  <td>{formatDate(emprunt.dateRetourPrevue)}</td>
                  <td>
                    <EmpruntStatusBadge emprunt={emprunt} />
                  </td>
                  <td className="text-right">
                    {isEnCours ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={isProcessing}
                        onClick={() => handleRetourClick(emprunt.id)}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 size={14} className="spinning" />
                            <span>{t('emprunts.validating')}</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw size={14} />
                            <span>{t('emprunts.validateReturn')}</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="table-subtext">
                        {t('emprunts.returnedOn', {
                          date: formatDate(emprunt.dateRetourEffective),
                        })}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
