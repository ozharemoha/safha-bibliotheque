import React, { useState } from 'react';
import {
  Eye,
  Edit3,
  Trash2,
  User,
  ShoppingBag,
  BookOpenCheck,
} from 'lucide-react';
import { getContrastColor } from '../../utils/colors';
import { useLanguage } from '../../i18n/LanguageContext';

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800';

export default function BookCard({
  livre,
  onViewDetails,
  onEdit,
  onDelete,
  onBorrow,
  onBuy,
}) {
  const { t } = useLanguage();
  const [deleting, setDeleting] = useState(false);

  const formattedPrice = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(livre.prix ?? 0);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      t('books.deleteConfirm', { title: livre.titre })
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await onDelete(livre.id);
    } finally {
      setDeleting(false);
    }
  };

  const stockAchat = livre.stockAchat ?? 0;
  const stockEmprunt = livre.stockEmprunt ?? 0;

  return (
    <article className="card book-card">
      <div className="book-cover-wrapper" onClick={() => onViewDetails(livre.id)}>
        <img
          src={livre.imageCouverture || FALLBACK_COVER}
          alt={livre.titre}
          className="book-cover-img"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_COVER;
          }}
          loading="lazy"
        />
        {livre.categorie && (
          <span className="book-category-badge">{livre.categorie.nom}</span>
        )}
        <span className="book-price-badge">{formattedPrice}</span>
      </div>

      <div className="book-card-content">
        <div className="book-meta-top">
          <span className="book-year">{livre.anneePublication}</span>
          <span className="book-isbn">ISBN {livre.isbn}</span>
        </div>

        <h3 className="card-title book-title" title={livre.titre}>
          {livre.titre}
        </h3>

        <p className="book-author-line">
          <User size={13} />
          <span>{livre.auteur?.nom || t('books.unknownAuthor')}</span>
        </p>

        {Array.isArray(livre.tags) && livre.tags.length > 0 && (
          <div className="book-tags-row">
            {livre.tags.slice(0, 4).map((tag) => (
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

        <div className="book-stocks-row">
          <span
            className={`stock-pill ${
              stockAchat > 0 ? 'stock-achat-ok' : 'stock-achat-out'
            }`}
          >
            {stockAchat > 0
              ? t('books.buyStock', { count: stockAchat })
              : t('books.outOfStock')}
          </span>

          <span
            className={`stock-pill ${
              stockEmprunt > 0 ? 'stock-emprunt-ok' : 'stock-emprunt-out'
            }`}
          >
            {stockEmprunt > 0
              ? t('books.borrowStock', { count: stockEmprunt })
              : t('books.unavailable')}
          </span>
        </div>

        {(onBorrow || onBuy) && (
          <div className="book-quick-tx-row">
            {onBorrow && (
              <button
                type="button"
                className="btn btn-sm btn-secondary book-tx-btn"
                disabled={stockEmprunt <= 0}
                onClick={() => onBorrow(livre)}
              >
                <BookOpenCheck size={13} />
                <span>{t('books.borrow')}</span>
              </button>
            )}
            {onBuy && (
              <button
                type="button"
                className="btn btn-sm btn-primary book-tx-btn"
                disabled={stockAchat <= 0}
                onClick={() => onBuy(livre)}
              >
                <ShoppingBag size={13} />
                <span>{t('books.buy')}</span>
              </button>
            )}
          </div>
        )}

        <div className="book-actions-footer">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => onViewDetails(livre.id)}
          >
            <Eye size={14} />
            <span>{t('common.details')}</span>
          </button>

          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => onEdit(livre)}
          >
            <Edit3 size={14} />
            <span>{t('common.edit')}</span>
          </button>

          <button
            type="button"
            className="btn-icon-danger"
            onClick={handleDelete}
            disabled={deleting}
            title={t('common.delete')}
            aria-label={t('common.delete')}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
