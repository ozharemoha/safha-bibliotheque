import React, { useState, useEffect } from 'react';
import { X, Loader2, Save, BookPlus } from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { getContrastColor } from '../../utils/colors';
import { useLanguage } from '../../i18n/LanguageContext';

export default function BookFormModal({ livre, onClose, onSaved }) {
  const { t } = useLanguage();
  const isEditing = Boolean(livre && livre.id);

  const [titre, setTitre] = useState(livre?.titre || '');
  const [isbn, setIsbn] = useState(livre?.isbn || '');
  const [resume, setResume] = useState(livre?.resume || '');
  const [prix, setPrix] = useState(livre?.prix ?? '24.90');
  const [stockAchat, setStockAchat] = useState(livre?.stockAchat ?? 5);
  const [stockEmprunt, setStockEmprunt] = useState(livre?.stockEmprunt ?? 3);
  const [anneePublication, setAnneePublication] = useState(
    livre?.anneePublication ?? new Date().getFullYear()
  );
  const [imageCouverture, setImageCouverture] = useState(
    livre?.imageCouverture || ''
  );
  const [categorieId, setCategorieId] = useState(
    livre?.categorieId ? String(livre.categorieId) : ''
  );
  const [auteurId, setAuteurId] = useState(
    livre?.auteurId ? String(livre.auteurId) : ''
  );
  const [selectedTagIds, setSelectedTagIds] = useState(
    Array.isArray(livre?.tags) ? livre.tags.map((tItem) => tItem.id) : []
  );

  const [categories, setCategories] = useState([]);
  const [auteurs, setAuteurs] = useState([]);
  const [tags, setTags] = useState([]);
  const [loadingRefs, setLoadingRefs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const loadRefs = async () => {
      setLoadingRefs(true);
      try {
        const [catRes, autRes, tagRes] = await Promise.all([
          fetch(`${API_BASE_URL}/categories`),
          fetch(`${API_BASE_URL}/auteurs`),
          fetch(`${API_BASE_URL}/tags`),
        ]);

        const [catData, autData, tagData] = await Promise.all([
          catRes.ok ? catRes.json() : [],
          autRes.ok ? autRes.json() : [],
          tagRes.ok ? tagRes.json() : [],
        ]);

        if (!active) return;
        setCategories(Array.isArray(catData) ? catData : []);
        setAuteurs(Array.isArray(autData) ? autData : []);
        setTags(Array.isArray(tagData) ? tagData : []);
      } catch {
        if (active) setError('Impossible de charger les référentiels.');
      } finally {
        if (active) setLoadingRefs(false);
      }
    };

    loadRefs();
    return () => {
      active = false;
    };
  }, []);

  const toggleTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (
      !titre.trim() ||
      !isbn.trim() ||
      !resume.trim() ||
      !categorieId ||
      !auteurId
    ) {
      setError(t('books.requiredFields'));
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        titre: titre.trim(),
        isbn: isbn.trim(),
        resume: resume.trim(),
        prix: parseFloat(prix),
        stockAchat: parseInt(stockAchat, 10) || 0,
        stockEmprunt: parseInt(stockEmprunt, 10) || 0,
        anneePublication:
          parseInt(anneePublication, 10) || new Date().getFullYear(),
        imageCouverture: imageCouverture.trim() || undefined,
        categorieId: parseInt(categorieId, 10),
        auteurId: parseInt(auteurId, 10),
        tagIds: selectedTagIds,
      };

      const url = isEditing
        ? `${API_BASE_URL}/livres/${livre.id}`
        : `${API_BASE_URL}/livres`;

      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.status === 409) {
        throw new Error(t('books.isbnConflict'));
      }
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'enregistrement du livre");
      }

      if (onSaved) onSaved(data, isEditing);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-dialog modal-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">
            <BookPlus size={20} className="text-primary" />
            <span>
              {isEditing ? t('books.editModalTitle') : t('books.addModalTitle')}
            </span>
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loadingRefs ? (
          <div className="state-box">
            <Loader2 size={28} className="spinning text-primary" />
            <p>{t('books.loadingRefs')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="app-form">
            <div className="form-row">
              <div className="form-group flex-2">
                <label htmlFor="livre-titre" className="form-label">
                  {t('books.formTitle')} <span className="required">*</span>
                </label>
                <input
                  id="livre-titre"
                  name="titre"
                  type="text"
                  className="form-input"
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  required
                />
              </div>

              <div className="form-group flex-1">
                <label htmlFor="livre-isbn" className="form-label">
                  {t('books.formIsbn')} <span className="required">*</span>
                </label>
                <input
                  id="livre-isbn"
                  name="isbn"
                  type="text"
                  className="form-input"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  placeholder="978-2070612758"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="livre-resume" className="form-label">
                {t('books.formResume')} <span className="required">*</span>
              </label>
              <textarea
                id="livre-resume"
                name="resume"
                rows="3"
                className="form-textarea"
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label htmlFor="livre-categorie" className="form-label">
                  {t('books.formCategory')} <span className="required">*</span>
                </label>
                <select
                  id="livre-categorie"
                  name="categorieId"
                  className="form-input"
                  value={categorieId}
                  onChange={(e) => setCategorieId(e.target.value)}
                  required
                >
                  <option value="">{t('books.selectCategory')}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group flex-1">
                <label htmlFor="livre-auteur" className="form-label">
                  {t('books.formAuthor')} <span className="required">*</span>
                </label>
                <select
                  id="livre-auteur"
                  name="auteurId"
                  className="form-input"
                  value={auteurId}
                  onChange={(e) => setAuteurId(e.target.value)}
                  required
                >
                  <option value="">{t('books.selectAuthor')}</option>
                  {auteurs.map((aut) => (
                    <option key={aut.id} value={aut.id}>
                      {aut.nom}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label htmlFor="livre-prix" className="form-label">
                  {t('books.formPrice')} <span className="required">*</span>
                </label>
                <input
                  id="livre-prix"
                  name="prix"
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  value={prix}
                  onChange={(e) => setPrix(e.target.value)}
                  required
                />
              </div>

              <div className="form-group flex-1">
                <label htmlFor="livre-stock-achat" className="form-label">
                  {t('books.formStockAchat')}
                </label>
                <input
                  id="livre-stock-achat"
                  name="stockAchat"
                  type="number"
                  min="0"
                  className="form-input"
                  value={stockAchat}
                  onChange={(e) => setStockAchat(e.target.value)}
                />
              </div>

              <div className="form-group flex-1">
                <label htmlFor="livre-stock-emprunt" className="form-label">
                  {t('books.formStockEmprunt')}
                </label>
                <input
                  id="livre-stock-emprunt"
                  name="stockEmprunt"
                  type="number"
                  min="0"
                  className="form-input"
                  value={stockEmprunt}
                  onChange={(e) => setStockEmprunt(e.target.value)}
                />
              </div>

              <div className="form-group flex-1">
                <label htmlFor="livre-annee" className="form-label">
                  {t('books.formYear')}
                </label>
                <input
                  id="livre-annee"
                  name="anneePublication"
                  type="number"
                  className="form-input"
                  value={anneePublication}
                  onChange={(e) => setAnneePublication(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="livre-image" className="form-label">
                {t('books.formCover')}{' '}
                <span className="label-hint">{t('common.optional')}</span>
              </label>
              <input
                id="livre-image"
                name="imageCouverture"
                type="url"
                className="form-input"
                value={imageCouverture}
                onChange={(e) => setImageCouverture(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
              />
            </div>

            <div className="form-group">
              <span className="form-label">{t('books.formTags')}</span>
              <div className="modal-tags-grid">
                {tags.map((tag) => {
                  const checked = selectedTagIds.includes(tag.id);
                  return (
                    <label
                      key={tag.id}
                      className={`modal-tag-checkbox ${checked ? 'checked' : ''}`}
                      style={
                        checked
                          ? {
                              backgroundColor: tag.couleur,
                              color: getContrastColor(tag.couleur),
                              borderColor: '#1c221e',
                            }
                          : undefined
                      }
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTag(tag.id)}
                      />
                      <span>{tag.nom}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="modal-actions-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={submitting}
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spinning" />
                    <span>{t('common.saving')}</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>
                      {isEditing
                        ? t('books.saveChanges')
                        : t('books.createBook')}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
