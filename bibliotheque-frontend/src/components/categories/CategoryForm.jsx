import React, { useState } from 'react';
import { PlusCircle, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { useLanguage } from '../../i18n/LanguageContext';

export default function CategoryForm({ onCategoryCreated }) {
  const { t } = useLanguage();
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [slug, setSlug] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleNomChange = (e) => {
    const value = e.target.value;
    setNom(value);
    const autoSlug = value
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(autoSlug);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const nomTrimmed = nom.trim();
    if (!nomTrimmed) {
      setError(t('books.requiredFields'));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom: nomTrimmed,
          description: description.trim() || undefined,
          slug: slug.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création de la catégorie');
      }

      setNom('');
      setDescription('');
      setSlug('');
      setSuccess(`« ${data.nom} » ✓`);

      if (onCategoryCreated) {
        onCategoryCreated(data);
      }

      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-card">
      <div className="form-header">
        <h3 className="form-title">
          <PlusCircle size={20} className="form-title-icon" />
          {t('categories.formTitle')}
        </h3>
        <p className="form-subtitle">{t('categories.formSubtitle')}</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="app-form">
        <div className="form-row">
          <div className="form-group flex-2">
            <label htmlFor="cat-nom" className="form-label">
              {t('categories.nameLabel')} <span className="required">*</span>
            </label>
            <input
              id="cat-nom"
              type="text"
              className="form-input"
              value={nom}
              onChange={handleNomChange}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group flex-1">
            <label htmlFor="cat-slug" className="form-label">
              {t('categories.slugLabel')}{' '}
              <span className="label-hint">{t('categories.slugAuto')}</span>
            </label>
            <input
              id="cat-slug"
              type="text"
              className="form-input"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="cat-desc" className="form-label">
            {t('categories.descLabel')}{' '}
            <span className="label-hint">{t('common.optional')}</span>
          </label>
          <textarea
            id="cat-desc"
            rows="3"
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={submitting || !nom.trim()}
            className="btn btn-primary"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="spinning" />
                {t('categories.creating')}
              </>
            ) : (
              <>
                <PlusCircle size={16} />
                {t('categories.submit')}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
