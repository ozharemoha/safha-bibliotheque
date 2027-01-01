import React, { useState, useEffect } from 'react';
import { X, Loader2, ShoppingBag } from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { useToast } from '../ui/Toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AchatFormModal({
  initialLivreId = '',
  onClose,
  onAchatCreated,
}) {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [livresDisponibles, setLivresDisponibles] = useState([]);
  const [livreId, setLivreId] = useState(
    initialLivreId ? String(initialLivreId) : ''
  );
  const [quantite, setQuantite] = useState(1);
  const [nomClient, setNomClient] = useState('');
  const [emailClient, setEmailClient] = useState('');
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
        const disponibles = list.filter((l) => (l.stockAchat ?? 0) > 0);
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

  const selectedLivre = livresDisponibles.find(
    (l) => String(l.id) === String(livreId)
  );

  const safeQuantite = Math.max(1, parseInt(quantite, 10) || 1);
  const totalCalcule = selectedLivre
    ? (selectedLivre.prix * safeQuantite).toFixed(2)
    : '0.00';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!livreId || !nomClient.trim() || !emailClient.trim()) {
      setError(t('books.requiredFields'));
      return;
    }

    if (selectedLivre && safeQuantite > selectedLivre.stockAchat) {
      const msg = t('achats.insufficientStock');
      setError(msg);
      showToast(msg, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/achats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          livreId: parseInt(livreId, 10),
          nomClient: nomClient.trim(),
          emailClient: emailClient.trim(),
          quantite: safeQuantite,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Erreur lors de l'enregistrement de l'achat";
        showToast(msg, 'error');
        throw new Error(msg);
      }

      const finalTotal = Number(data.prixTotal ?? totalCalcule).toFixed(2);
      showToast(t('achats.orderSuccess', { total: finalTotal }), 'success');
      if (onAchatCreated) onAchatCreated(data);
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
            <ShoppingBag size={20} className="text-primary" />
            <span>{t('achats.modalTitle')}</span>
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
            <p>{t('achats.loadingCatalog')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="app-form">
            <div className="form-group">
              <label htmlFor="achat-livre" className="form-label">
                {t('achats.bookLabel')} <span className="required">*</span>
              </label>
              <select
                id="achat-livre"
                name="livreId"
                className="form-input"
                value={livreId}
                onChange={(e) => {
                  setLivreId(e.target.value);
                  setQuantite(1);
                }}
                required
              >
                <option value="">{t('achats.selectBook')}</option>
                {livresDisponibles.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.titre} — {Number(l.prix).toFixed(2)} € ({l.stockAchat})
                  </option>
                ))}
              </select>
            </div>

            {selectedLivre && (
              <div className="achat-book-summary">
                <div>
                  <span className="achat-summary-label">
                    {t('achats.unitPriceLabel')}
                  </span>
                  <strong>{Number(selectedLivre.prix).toFixed(2)} €</strong>
                </div>
                <div>
                  <span className="achat-summary-label">
                    {t('achats.stockAvailableLabel')}
                  </span>
                  <strong>
                    {t('achats.units', { count: selectedLivre.stockAchat })}
                  </strong>
                </div>
              </div>
            )}

            <div className="form-row">
              <div className="form-group flex-1">
                <label htmlFor="achat-quantite" className="form-label">
                  {t('achats.quantity')} <span className="required">*</span>
                </label>
                <input
                  id="achat-quantite"
                  name="quantite"
                  type="number"
                  min="1"
                  max={selectedLivre?.stockAchat || 1}
                  className="form-input"
                  value={quantite}
                  onChange={(e) => setQuantite(e.target.value)}
                  required
                />
              </div>

              <div className="form-group flex-2">
                <label htmlFor="achat-nom" className="form-label">
                  {t('achats.clientName')} <span className="required">*</span>
                </label>
                <input
                  id="achat-nom"
                  name="nomClient"
                  type="text"
                  className="form-input"
                  value={nomClient}
                  onChange={(e) => setNomClient(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="achat-email" className="form-label">
                {t('achats.clientEmail')} <span className="required">*</span>
              </label>
              <input
                id="achat-email"
                name="emailClient"
                type="email"
                className="form-input"
                value={emailClient}
                onChange={(e) => setEmailClient(e.target.value)}
                required
              />
            </div>

            <div className="achat-total-banner">
              <span>{t('achats.totalToPay')}</span>
              <strong className="achat-total-amount">{totalCalcule} €</strong>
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
                disabled={submitting || !selectedLivre}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spinning" />
                    <span>{t('common.saving')}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={16} />
                    <span>{t('achats.confirmOrder')}</span>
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
