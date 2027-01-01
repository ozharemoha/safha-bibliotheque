import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpenCheck,
  PlusCircle,
  RefreshCw,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import EmpruntTable from './EmpruntTable';
import EmpruntFormModal from './EmpruntFormModal';
import { useToast } from '../ui/Toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function EmpruntsManager() {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [emprunts, setEmprunts] = useState([]);
  const [statutFilter, setStatutFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchEmprunts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = statutFilter
        ? `${API_BASE_URL}/emprunts?statut=${statutFilter}`
        : `${API_BASE_URL}/emprunts`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Erreur ${res.status} lors du chargement des emprunts`);
      }
      const data = await res.json();
      setEmprunts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statutFilter]);

  useEffect(() => {
    fetchEmprunts();
  }, [fetchEmprunts]);

  const handleRetour = async (empruntId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/emprunts/${empruntId}/retour`, {
        method: 'PATCH',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors du retour du livre');
      }
      showToast(t('emprunts.returnSuccess'), 'success');
      await fetchEmprunts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <BookOpenCheck size={26} className="section-title-icon" />
            {t('emprunts.title')}
          </h2>
          <p className="section-subtitle">{t('emprunts.subtitle')}</p>
        </div>

        <div className="section-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchEmprunts}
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
            <span>{t('emprunts.newBorrow')}</span>
          </button>
        </div>
      </div>

      <div className="auteurs-tab-bar">
        <button
          type="button"
          className={`auteurs-tab-btn ${statutFilter === '' ? 'active' : ''}`}
          onClick={() => setStatutFilter('')}
        >
          <span>{t('emprunts.all')}</span>
        </button>

        <button
          type="button"
          className={`auteurs-tab-btn ${
            statutFilter === 'EN_COURS' ? 'active' : ''
          }`}
          onClick={() => setStatutFilter('EN_COURS')}
        >
          <span>{t('emprunts.ongoing')}</span>
        </button>

        <button
          type="button"
          className={`auteurs-tab-btn ${
            statutFilter === 'RENDU' ? 'active' : ''
          }`}
          onClick={() => setStatutFilter('RENDU')}
        >
          <span>{t('emprunts.returned')}</span>
        </button>
      </div>

      {loading && (
        <div className="state-box loading-box">
          <Loader2 size={32} className="spinning text-primary" />
          <p>{t('emprunts.loading')}</p>
        </div>
      )}

      {error && (
        <div className="state-box error-box">
          <AlertCircle size={32} className="text-danger" />
          <p className="error-text">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={fetchEmprunts}
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && (
        <EmpruntTable emprunts={emprunts} onRetour={handleRetour} />
      )}

      {showModal && (
        <EmpruntFormModal
          onClose={() => setShowModal(false)}
          onEmpruntCreated={fetchEmprunts}
        />
      )}
    </div>
  );
}
