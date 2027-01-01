import React, { useState } from 'react';
import { Tag, PlusCircle, Loader2, Palette } from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { getContrastColor } from '../../utils/colors';
import { useLanguage } from '../../i18n/LanguageContext';

export default function TagForm({ onTagCreated }) {
  const { t } = useLanguage();
  const [nom, setNom] = useState('');
  const [couleur, setCouleur] = useState('#3b82f6');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const presetColors = [
    '#3b82f6',
    '#10b981',
    '#8b5cf6',
    '#f59e0b',
    '#ef4444',
    '#ec4899',
    '#06b6d4',
    '#64748b',
  ];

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
      const response = await fetch(`${API_BASE_URL}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: nomTrimmed,
          couleur: couleur || '#3b82f6',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création du tag');
      }

      setNom('');
      setCouleur('#3b82f6');
      setSuccess(`« ${data.nom} » ✓`);

      if (onTagCreated) {
        onTagCreated(data);
      }

      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const textColor = getContrastColor(couleur);

  return (
    <div className="form-card">
      <div className="form-header">
        <h3 className="form-title">
          <Tag size={20} className="form-title-icon" />
          {t('tags.formTitle')}
        </h3>
        <p className="form-subtitle">{t('tags.formSubtitle')}</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="app-form">
        <div className="tag-form-grid">
          <div className="form-group flex-2">
            <label htmlFor="tag-nom" className="form-label">
              {t('tags.nameLabel')} <span className="required">*</span>
            </label>
            <input
              id="tag-nom"
              type="text"
              className="form-input"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group flex-1">
            <label htmlFor="tag-couleur" className="form-label">
              {t('tags.colorLabel')} <span className="label-hint">({couleur})</span>
            </label>
            <div className="color-picker-wrapper">
              <input
                id="tag-couleur"
                type="color"
                className="native-color-picker"
                value={couleur}
                onChange={(e) => setCouleur(e.target.value)}
                disabled={submitting}
              />
              <span className="color-hex-label">{couleur.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <div className="palette-row">
          <span className="palette-label">
            <Palette size={14} /> {t('tags.suggestions')}
          </span>
          <div className="preset-swatches">
            {presetColors.map((hex) => (
              <button
                key={hex}
                type="button"
                className={`color-swatch ${
                  couleur.toLowerCase() === hex.toLowerCase() ? 'active' : ''
                }`}
                style={{ backgroundColor: hex }}
                onClick={() => setCouleur(hex)}
                title={hex}
              />
            ))}
          </div>
        </div>

        <div className="preview-container">
          <span className="preview-label">{t('tags.preview')}</span>
          <div
            className="tag-badge-pill preview-pill"
            style={{
              backgroundColor: couleur,
              color: textColor,
            }}
          >
            <Tag size={13} style={{ color: textColor }} />
            <span className="tag-pill-name">{nom.trim() || t('tags.nameLabel')}</span>
            <span
              className="tag-pill-count"
              style={{
                backgroundColor:
                  textColor === '#ffffff'
                    ? 'rgba(255,255,255,0.25)'
                    : 'rgba(0,0,0,0.12)',
                color: textColor,
              }}
            >
              0 {t('common.booksCount')}
            </span>
          </div>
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
                {t('tags.creating')}
              </>
            ) : (
              <>
                <PlusCircle size={16} />
                {t('tags.submit')}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
