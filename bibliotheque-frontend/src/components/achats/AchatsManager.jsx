import React, { useState, useEffect, useCallback } from 'react';
import {
  ShoppingBag,
  PlusCircle,
  RefreshCw,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import AchatTable from './AchatTable';
import AchatFormModal from './AchatFormModal';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AchatsManager() {
  const { t } = useLanguage();
  const [achats, setAchats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchAchats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/achats`);
      if (!res.ok) {
        throw new Error(`Erreur ${res.status} lors du chargement des achats`);
      }
      const data = await res.json();
      setAchats(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAchats();
  }, [fetchAchats]);

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <ShoppingBag size={26} className="section-title-icon" />
            {t('achats.title')}
          </h2>
          <p className="section-subtitle">{t('achats.subtitle')}</p>
        </div>

        <div className="section-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchAchats}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spinning' : ''} />
            <span>{t('common.refresh')}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <PlusCircle size={16} />
            <span>{t('achats.newOrder')}</span>
          </button>
        </div>
      </div>

      {loading && (
        <div className="state-box loading-box">
          <Loader2 size={32} className="spinning text-primary" />
          <p>{t('achats.loading')}</p>
        </div>
      )}

      {error && (
        <div className="state-box error-box">
          <AlertCircle size={32} className="text-danger" />
          <p className="error-text">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={fetchAchats}
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && <AchatTable achats={achats} />}

      {showModal && (
        <AchatFormModal
          onClose={() => setShowModal(false)}
          onAchatCreated={fetchAchats}
        />
      )}
    </div>
  );
}
