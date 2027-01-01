import React, { useState, useEffect, useCallback } from 'react';
import TagForm from './TagForm';
import { API_BASE_URL } from '../../api/apiConfig';
import { getContrastColor } from '../../utils/colors';
import { Tag, Loader2, AlertCircle, RefreshCw, X, Sparkles } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function TagList() {
  const { t } = useLanguage();
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTags = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/tags`);
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: Impossible de récupérer les tags`);
      }
      const data = await response.json();
      setTags(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Impossible de joindre le serveur API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const handleDelete = async (id, nom) => {
    const confirmation = window.confirm(
      t('tags.deleteConfirm', { name: nom })
    );
    if (!confirmation) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tags/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la suppression');
      }
      setTags((prev) => prev.filter((tItem) => tItem.id !== id));
    } catch (err) {
      alert(`Erreur : ${err.message}`);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <Tag size={24} className="section-title-icon" />
            {t('tags.title')}
          </h2>
          <p className="section-subtitle">{t('tags.subtitle')}</p>
        </div>
        <button
          onClick={fetchTags}
          disabled={loading}
          className="btn btn-secondary"
          title={t('common.refresh')}
        >
          <RefreshCw size={15} className={loading ? 'spinning' : ''} />
          <span>{t('common.refresh')}</span>
        </button>
      </div>

      <TagForm onTagCreated={fetchTags} />

      <div className="list-wrapper">
        <div className="list-meta">
          <span className="list-count-badge">
            <Sparkles size={14} />
            {tags.length} {t('tags.countLabel')}
          </span>
        </div>

        {loading && (
          <div className="state-box loading-box">
            <Loader2 size={32} className="spinning text-primary" />
            <p>{t('tags.loading')}</p>
          </div>
        )}

        {error && (
          <div className="state-box error-box">
            <AlertCircle size={32} className="text-danger" />
            <p className="error-text">{error}</p>
            <button onClick={fetchTags} className="btn btn-sm btn-primary">
              {t('common.retry')}
            </button>
          </div>
        )}

        {!loading && !error && tags.length === 0 && (
          <div className="state-box empty-box">
            <Tag size={40} className="text-muted" />
            <p>{t('tags.empty')}</p>
            <p className="text-sm text-muted">{t('tags.emptyHint')}</p>
          </div>
        )}

        {!loading && !error && tags.length > 0 && (
          <div className="tags-pill-cloud">
            {tags.map((tag) => {
              const textColor = getContrastColor(tag.couleur);
              const livresCount = tag.nombreLivres ?? 0;

              return (
                <div
                  key={tag.id}
                  className="tag-badge-pill"
                  style={{
                    backgroundColor: tag.couleur || '#3b82f6',
                    color: textColor,
                  }}
                >
                  <Tag size={13} style={{ color: textColor }} />
                  <span className="tag-pill-name">{tag.nom}</span>

                  <span
                    className="tag-pill-count"
                    style={{
                      backgroundColor:
                        textColor === '#ffffff'
                          ? 'rgba(255, 255, 255, 0.25)'
                          : 'rgba(0, 0, 0, 0.12)',
                      color: textColor,
                    }}
                  >
                    {livresCount} {t('common.booksCount')}
                  </span>

                  <button
                    onClick={() => handleDelete(tag.id, tag.nom)}
                    className="tag-delete-btn"
                    title={t('common.delete')}
                    aria-label={t('common.delete')}
                    style={{ color: textColor }}
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
