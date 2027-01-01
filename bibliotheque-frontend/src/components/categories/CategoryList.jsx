import React, { useState, useEffect, useCallback } from 'react';
import CategoryCard from './CategoryCard';
import CategoryForm from './CategoryForm';
import { API_BASE_URL } from '../../api/apiConfig';
import { FolderTree, Loader2, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function CategoryList() {
  const { t } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/categories`);
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: Impossible de récupérer les catégories`);
      }
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Impossible de joindre le serveur API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la suppression');
      }
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
    } catch (err) {
      alert(`Erreur : ${err.message}`);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <FolderTree size={24} className="section-title-icon" />
            {t('categories.title')}
          </h2>
          <p className="section-subtitle">{t('categories.subtitle')}</p>
        </div>
        <button
          onClick={fetchCategories}
          disabled={loading}
          className="btn btn-secondary"
          title={t('common.refresh')}
        >
          <RefreshCw size={15} className={loading ? 'spinning' : ''} />
          <span>{t('common.refresh')}</span>
        </button>
      </div>

      <CategoryForm onCategoryCreated={fetchCategories} />

      <div className="list-wrapper">
        <div className="list-meta">
          <span className="list-count-badge">
            <Sparkles size={14} />
            {categories.length} {t('categories.countLabel')}
          </span>
        </div>

        {loading && (
          <div className="state-box loading-box">
            <Loader2 size={32} className="spinning text-primary" />
            <p>{t('categories.loading')}</p>
          </div>
        )}

        {error && (
          <div className="state-box error-box">
            <AlertCircle size={32} className="text-danger" />
            <p className="error-text">{error}</p>
            <button onClick={fetchCategories} className="btn btn-sm btn-primary">
              {t('common.retry')}
            </button>
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <div className="state-box empty-box">
            <FolderTree size={40} className="text-muted" />
            <p>{t('categories.empty')}</p>
            <p className="text-sm text-muted">{t('categories.emptyHint')}</p>
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <div className="cards-grid">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                categorie={cat}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
