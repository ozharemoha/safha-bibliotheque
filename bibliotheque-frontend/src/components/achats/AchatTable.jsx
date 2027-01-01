import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AchatTable({ achats }) {
  const { t, lang } = useLanguage();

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

  if (!achats || achats.length === 0) {
    return (
      <div className="state-box empty-box">
        <ShoppingBag size={40} className="text-muted" />
        <p>{t('achats.empty')}</p>
      </div>
    );
  }

  const totalVentes = achats
    .reduce((acc, a) => acc + (Number(a.prixTotal) || 0), 0)
    .toFixed(2);

  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t('achats.colOrderNum')}</th>
              <th>{t('achats.colDate')}</th>
              <th>{t('achats.colBookPrice')}</th>
              <th>{t('achats.colQty')}</th>
              <th>{t('achats.colPaid')}</th>
              <th>{t('achats.colClient')}</th>
            </tr>
          </thead>
          <tbody>
            {achats.map((achat) => (
              <tr key={achat.id}>
                <td>
                  <span className="slug-badge">
                    #ACH-{String(achat.id).padStart(3, '0')}
                  </span>
                </td>
                <td>{formatDate(achat.dateAchat)}</td>
                <td>
                  <div className="table-person-cell">
                    <strong>
                      {achat.livre?.titre || `Livre #${achat.livreId}`}
                    </strong>
                    <span className="table-subtext">
                      {t('achats.unitPrice')}{' '}
                      {Number(achat.prixUnitaire ?? 0).toFixed(2)} €
                    </span>
                  </div>
                </td>
                <td>
                  <span className="count-badge">× {achat.quantite}</span>
                </td>
                <td>
                  <strong className="text-primary">
                    {Number(achat.prixTotal ?? 0).toFixed(2)} €
                  </strong>
                </td>
                <td>
                  <div className="table-person-cell">
                    <strong>{achat.nomClient}</strong>
                    <span className="table-subtext">{achat.emailClient}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="table-total-row">
              <td colSpan={4}>
                <strong>
                  {t('achats.revenueTotal', { count: achats.length })}
                </strong>
              </td>
              <td colSpan={2}>
                <strong className="table-revenue-value">{totalVentes} €</strong>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
