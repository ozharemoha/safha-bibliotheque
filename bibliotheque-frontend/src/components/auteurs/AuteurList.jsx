import React, { useState, useEffect, useCallback } from 'react';
import AuteurCard from './AuteurCard';
import AuteurForm from './AuteurForm';
import OpenLibraryImport from './OpenLibraryImport';
import { API_BASE_URL } from '../../api/apiConfig';
import {
  Users,
  Loader2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  PlusCircle,
  Search,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AuteurList() {
  const { t } = useLanguage();
  const [auteurs, setAuteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [formInitialData, setFormInitialData] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const fetchAuteurs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/auteurs`);
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: Impossible de récupérer les auteurs`);
      }
      const data = await response.json();
      setAuteurs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Impossible de joindre le serveur API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuteurs();
  }, [fetchAuteurs]);

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auteurs/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de la suppression de l'auteur");
      }
      setAuteurs((prev) => prev.filter((a) => a.id !== id));
      setToastMessage(t('auteurs.deletedMsg'));
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      alert(`Erreur : ${err.message}`);
    }
  };

  const handleAuteurCreated = (newAuteur) => {
    fetchAuteurs();
    setActiveTab('list');
    setToastMessage(t('auteurs.createdMsg', { name: newAuteur.nom }));
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleFillFormFromOpenLibrary = (author) => {
    setFormInitialData({
      nom: author.nom,
      nationalite: author.nationalite || 'Internationale',
      photoUrl: author.photoUrl || '',
      bio: author.bio || (author.topWork ? `Auteur(e) de « ${author.topWork} »` : ''),
    });
    setActiveTab('form');
  };

  const filteredAuteurs = auteurs.filter((a) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      a.nom.toLowerCase().includes(term) ||
      (a.nationalite && a.nationalite.toLowerCase().includes(term)) ||
      (a.bio && a.bio.toLowerCase().includes(term))
    );
  });

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <Users size={24} className="section-title-icon" />
            {t('auteurs.title')}
          </h2>
          <p className="section-subtitle">{t('auteurs.subtitle')}</p>
        </div>

        <div className="section-header-actions">
          <button
            onClick={fetchAuteurs}
            disabled={loading}
            className="btn btn-secondary"
            title={t('common.refresh')}
          >
            <RefreshCw size={15} className={loading ? 'spinning' : ''} />
            <span>{t('common.refresh')}</span>
          </button>
        </div>
      </div>

      <div className="auteurs-tab-bar">
        <button
          type="button"
          className={`auteurs-tab-btn ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          <Users size={16} />
          <span>{t('auteurs.tabRegistered')}</span>
          <span className="tab-pill">{auteurs.length}</span>
        </button>

        <button
          type="button"
          className={`auteurs-tab-btn tab-highlight ${
            activeTab === 'recherche' ? 'active' : ''
          }`}
          onClick={() => setActiveTab('recherche')}
        >
          <Search size={16} />
          <span>{t('auteurs.tabSearchImport')}</span>
        </button>

        <button
          type="button"
          className={`auteurs-tab-btn ${activeTab === 'form' ? 'active' : ''}`}
          onClick={() => {
            setFormInitialData(null);
            setActiveTab('form');
          }}
        >
          <PlusCircle size={16} />
          <span>{t('auteurs.tabManual')}</span>
        </button>
      </div>

      {toastMessage && (
        <div className="alert alert-success mt-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {activeTab === 'form' && (
        <AuteurForm
          onAuteurCreated={handleAuteurCreated}
          initialData={formInitialData}
        />
      )}

      {activeTab === 'recherche' && (
        <OpenLibraryImport
          existingAuteurs={auteurs}
          onAuteurImported={fetchAuteurs}
          onFillForm={handleFillFormFromOpenLibrary}
        />
      )}

      {activeTab === 'list' && (
        <div className="list-wrapper">
          <div className="list-meta-bar">
            <span className="list-count-badge">
              <Sparkles size={14} />
              {auteurs.length} {t('auteurs.countLabel')}
            </span>

            <div className="local-filter-wrapper">
              <Search size={15} className="text-muted" />
              <input
                type="text"
                placeholder={t('auteurs.filterPlaceholder')}
                className="local-filter-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="filter-clear-btn"
                  onClick={() => setSearchTerm('')}
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {loading && (
            <div className="state-box loading-box">
              <Loader2 size={32} className="spinning text-primary" />
              <p>{t('auteurs.loading')}</p>
            </div>
          )}

          {error && (
            <div className="state-box error-box">
              <AlertCircle size={32} className="text-danger" />
              <p className="error-text">{error}</p>
              <button onClick={fetchAuteurs} className="btn btn-sm btn-primary">
                {t('common.retry')}
              </button>
            </div>
          )}

          {!loading && !error && filteredAuteurs.length === 0 && (
            <div className="state-box empty-box">
              <Users size={40} className="text-muted" />
              <p>
                {searchTerm
                  ? t('auteurs.noMatch', { term: searchTerm })
                  : t('auteurs.empty')}
              </p>
              <div className="empty-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => setActiveTab('recherche')}
                >
                  <Search size={14} />
                  <span>{t('auteurs.tabSearchImport')}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setActiveTab('form')}
                >
                  <PlusCircle size={14} />
                  <span>{t('auteurs.createBtn')}</span>
                </button>
              </div>
            </div>
          )}

          {!loading && !error && filteredAuteurs.length > 0 && (
            <div className="auteurs-responsive-grid">
              {filteredAuteurs.map((auteur) => (
                <AuteurCard
                  key={auteur.id}
                  auteur={auteur}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
