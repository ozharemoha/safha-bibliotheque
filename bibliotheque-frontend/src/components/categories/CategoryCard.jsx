import React, { useState } from 'react';
import { BookOpen, Trash2, Hash } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function CategoryCard({ categorie, onDelete }) {
  const { t } = useLanguage();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmation = window.confirm(
      t('categories.deleteConfirm', { name: categorie.nom })
    );
    if (!confirmation) return;

    setDeleting(true);
    try {
      await onDelete(categorie.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="card category-card">
      <div className="card-header">
        <div className="card-title-group">
          <h3 className="card-title">{categorie.nom}</h3>
          <span className="slug-badge">
            <Hash size={12} />
            {categorie.slug || '—'}
          </span>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="btn-icon-danger"
          title={t('common.delete')}
          aria-label={t('common.delete')}
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="card-body">
        <p className="category-description">
          {categorie.description || t('categories.noDesc')}
        </p>
      </div>

      <div className="card-footer">
        <span className="count-badge">
          <BookOpen size={14} />
          <span>
            {categorie.nombreLivres ?? 0} {t('common.booksCount')}
          </span>
        </span>
      </div>
    </div>
  );
}
