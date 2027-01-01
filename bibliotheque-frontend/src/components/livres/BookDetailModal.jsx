import React, { useState, useEffect } from 'react';
import {
  X,
  Loader2,
  AlertCircle,
  Calendar,
  Hash,
  User,
  BookOpen,
  ShoppingBag,
  BookOpenCheck,
  Clock,
} from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { getContrastColor } from '../../utils/colors';
import { useLanguage } from '../../i18n/LanguageContext';

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800';

export default function BookDetailModal({
  livreId,
  onClose,
  onFilterByAuthor,
  onBorrow,
  onBuy,
}) {
  const { t, lang } = useLanguage();
  const [livre, setLivre] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!livreId) return undefined;
    let active = true;

    const loadDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/livres/${livreId}`);
        if (!res.ok) {
          throw new Error(`Erreur ${res.status} : Impossible de charger les détails`);
        }
        const data = await res.json();
        if (active) setLivre(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      active = false;
    };
  }, [livreId]);

  if (!livreId) return null;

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

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-dialog modal-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label={t('common.close')}
        >
          <X size={20} />
        </button>

        {loading && (
          <div className="state-box">
            <Loader2 size={32} className="spinning text-primary" />
            <p>{t('books.detailLoading')}</p>
          </div>
        )}

        {error && (
          <div className="state-box error-box">
            <AlertCircle size={32} className="text-danger" />
            <p className="error-text">{error}</p>
          </div>
        )}

        {!loading && !error && livre && (
          <div className="book-detail-layout">
            <div className="book-detail-cover-col">
              <img
                src={livre.imageCouverture || FALLBACK_COVER}
                alt={livre.titre}
                className="book-detail-cover"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_COVER;
                }}
              />
              <div className="book-detail-price-card">
                <span className="detail-price-label">{t('books.salePrice')}</span>
                <strong className="detail-price-value">
                  {new Intl.NumberFormat('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                  }).format(livre.prix ?? 0)}
                </strong>
              </div>
            </div>

            <div className="book-detail-info-col">
              <div className="book-detail-badges">
                {livre.categorie && (
                  <span className="count-badge">{livre.categorie.nom}</span>
                )}
                <span className="slug-badge">
                  <Hash size={12} /> {livre.isbn}
                </span>
                <span className="slug-badge">
                  <Calendar size={12} /> {livre.anneePublication}
                </span>
              </div>

              <h2 className="book-detail-title">{livre.titre}</h2>

              <p className="book-detail-added">
                {t('books.addedOn', { date: formatDate(livre.createdAt) })}
              </p>

              <div className="book-detail-section">
                <h4>{t('books.summaryHeading')}</h4>
                <p className="book-detail-resume">{livre.resume}</p>
              </div>

              {Array.isArray(livre.tags) && livre.tags.length > 0 && (
                <div className="book-detail-tags">
                  {livre.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="book-tag-chip"
                      style={{
                        backgroundColor: tag.couleur,
                        color: getContrastColor(tag.couleur),
                      }}
                    >
                      {tag.nom}
                    </span>
                  ))}
                </div>
              )}

              {livre.auteur && (
                <div className="book-detail-author-box">
                  <img
                    src={
                      livre.auteur.photoUrl ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                    }
                    alt={livre.auteur.nom}
                    className="detail-author-avatar"
                  />
                  <div className="detail-author-meta">
                    <div className="detail-author-top">
                      <strong>
                        <User size={13} className="inline-mr" />
                        {livre.auteur.nom}
                      </strong>
                      {livre.auteur.nationalite && (
                        <span className="text-muted text-sm">
                          • {livre.auteur.nationalite}
                        </span>
                      )}
                    </div>
                    {livre.auteur.bio && (
                      <p className="detail-author-bio">{livre.auteur.bio}</p>
                    )}
                    {onFilterByAuthor && (
                      <button
                        type="button"
                        className="bio-toggle-btn"
                        onClick={() => {
                          onFilterByAuthor(livre.auteur);
                          onClose();
                        }}
                      >
                        <BookOpen size={12} className="inline-mr" />
                        {t('books.seeAuthorBooks')}
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="book-detail-stocks-grid">
                <div className="detail-stock-box">
                  <span className="detail-stock-label">
                    {t('books.buyStockLabel')}
                  </span>
                  <strong
                    className={
                      livre.stockAchat > 0 ? 'text-success' : 'text-danger'
                    }
                  >
                    {livre.stockAchat > 0
                      ? t('books.copies', { count: livre.stockAchat })
                      : t('books.exhaustedZero')}
                  </strong>
                </div>

                <div className="detail-stock-box">
                  <span className="detail-stock-label">
                    {t('books.borrowStockLabel')}
                  </span>
                  <strong
                    className={
                      livre.stockEmprunt > 0 ? 'text-primary' : 'text-muted'
                    }
                  >
                    {livre.stockEmprunt > 0
                      ? t('books.availableCount', { count: livre.stockEmprunt })
                      : t('books.unavailableZero')}
                  </strong>
                </div>
              </div>

              {Array.isArray(livre.emprunts) && livre.emprunts.length > 0 && (
                <div className="book-detail-loans">
                  <h5>
                    <Clock size={14} className="inline-mr" />
                    {t('books.activeLoans', { count: livre.emprunts.length })}
                  </h5>
                  <ul>
                    {livre.emprunts.map((emp) => (
                      <li key={emp.id}>
                        {t('books.loanDueLine', {
                          id: emp.id,
                          date: formatDate(emp.dateRetourPrevue),
                        })}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="modal-actions-row">
                {onBorrow && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={livre.stockEmprunt <= 0}
                    onClick={() => {
                      onClose();
                      onBorrow(livre);
                    }}
                  >
                    <BookOpenCheck size={16} />
                    <span>{t('books.borrow')}</span>
                  </button>
                )}
                {onBuy && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={livre.stockAchat <= 0}
                    onClick={() => {
                      onClose();
                      onBuy(livre);
                    }}
                  >
                    <ShoppingBag size={16} />
                    <span>{t('books.buy')}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                >
                  {t('common.close')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
