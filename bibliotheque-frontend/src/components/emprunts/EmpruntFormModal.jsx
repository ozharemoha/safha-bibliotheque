import React, { useState, useEffect } from 'react';
import { X, Loader2, BookOpenCheck } from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { useToast } from '../ui/Toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function EmpruntFormModal({
  initialLivreId = '',
  onClose,
  onEmpruntCreated,
}) {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [livresDisponibles, setLivresDisponibles] = useState([]);
  const [livreId, setLivreId] = useState(
    initialLivreId ? String(initialLivreId) : ''
  );
  const [nomEmprunteur, setNomEmprunteur] = useState('');
  const [emailEmprunteur, setEmailEmprunteur] = useState('');
  const [dureeJours, setDureeJours] = useState(14);
  const [loadingLivres, setLoadingLivres] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const loadBooks = async () => {
      setLoadingLivres(true);
      try {
        const res = await fetch(`${API_BASE_URL}/livres`);
        if (!res.ok) throw new Error('Erreur lors du chargement des livres');
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.data || [];
        const disponibles = list.filter((l) => (l.stockEmprunt ?? 0) > 0);
        if (active) setLivresDisponibles(disponibles);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoadingLivres(false);
      }
    };
    loadBooks();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!livreId || !nomEmprunteur.trim() || !emailEmprunteur.trim()) {
      setError(t('books.requiredFields'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/emprunts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          livreId: parseInt(livreId, 10),
          nomEmprunteur: nomEmprunteur.trim(),
          emailEmprunteur: emailEmprunteur.trim(),
          dureeJours: parseInt(dureeJours, 10) || 14,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Erreur lors de l'enregistrement de l'emprunt";
        showToast(msg, 'error');
        throw new Error(msg);
      }

      showToast(t('emprunts.borrowSuccess'), 'success');
      if (onEmpruntCreated) onEmpruntCreated(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            <BookOpenCheck size={20} className="text-primary" />
            <span>{t('emprunts.modalTitle')}</span>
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

        {loadingLivres ? (
          <div className="state-box">
            <Loader2 size={28} className="spinning text-primary" />
            <p>{t('emprunts.loadingBooks')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="app-form">
            <div className="form-group">
              <label htmlFor="emprunt-livre" className="form-label">
                {t('emprunts.bookLabel')} <span className="required">*</span>
              </label>
              <select
                id="emprunt-livre"
                name="livreId"
                className="form-input"
                value={livreId}
                onChange={(e) => setLivreId(e.target.value)}
                required
              >
                <option value="">{t('emprunts.selectBook')}</option>
                {livresDisponibles.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.titre} ({t('emprunts.availableStock', { count: l.stockEmprunt })})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="emprunt-nom" className="form-label">
                {t('emprunts.borrowerName')} <span className="required">*</span>
              </label>
              <input
                id="emprunt-nom"
                name="nomEmprunteur"
                type="text"
                className="form-input"
                value={nomEmprunteur}
                onChange={(e) => setNomEmprunteur(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group flex-2">
                <label htmlFor="emprunt-email" className="form-label">
                  {t('emprunts.borrowerEmail')} <span className="required">*</span>
                </label>
                <input
                  id="emprunt-email"
                  name="emailEmprunteur"
                  type="email"
                  className="form-input"
                  value={emailEmprunteur}
                  onChange={(e) => setEmailEmprunteur(e.target.value)}
                  required
                />
              </div>

              <div className="form-group flex-1">
                <label htmlFor="emprunt-duree" className="form-label">
                  {t('emprunts.durationDays')}
                </label>
                <input
                  id="emprunt-duree"
                  name="dureeJours"
                  type="number"
                  min="1"
                  max="90"
                  className="form-input"
                  value={dureeJours}
                  onChange={(e) => setDureeJours(e.target.value)}
                  required
                />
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
                disabled={submitting || livresDisponibles.length === 0}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spinning" />
                    <span>{t('common.saving')}</span>
                  </>
                ) : (
                  <>
                    <BookOpenCheck size={16} />
                    <span>{t('emprunts.submitBorrow')}</span>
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
