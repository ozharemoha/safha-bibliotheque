import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  Users,
  Tag,
  BookOpenCheck,
  ShoppingBag,
  PlusCircle,
  RotateCcw,
  RefreshCw,
  Loader2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import StatKpiCard from './StatKpiCard';
import EmpruntFormModal from '../emprunts/EmpruntFormModal';
import AchatFormModal from '../achats/AchatFormModal';
import BookFormModal from '../livres/BookFormModal';
import { useToast } from '../ui/Toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resetting, setResetting] = useState(false);

  const [showEmpruntModal, setShowEmpruntModal] = useState(false);
  const [showAchatModal, setShowAchatModal] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/seed/stats`);
      if (!res.ok) {
        throw new Error(`Erreur ${res.status} lors du chargement des statistiques`);
      }
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleResetDatabase = async () => {
    const confirmed = window.confirm(t('dashboard.resetConfirm'));
    if (!confirmed) return;

    setResetting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/seed/reset`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la réinitialisation');
      }
      showToast(t('dashboard.resetSuccess'), 'success');
      await fetchStats();
    } catch (err) {
      showToast(`Erreur : ${err.message}`, 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <LayoutDashboard size={26} className="section-title-icon" />
            {t('dashboard.title')}
          </h2>
          <p className="section-subtitle">{t('dashboard.subtitle')}</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={fetchStats}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spinning' : ''} />
          <span>{t('common.refresh')}</span>
        </button>
      </div>

      {loading && (
        <div className="state-box loading-box">
          <Loader2 size={32} className="spinning text-primary" />
          <p>{t('dashboard.loading')}</p>
        </div>
      )}

      {error && (
        <div className="state-box error-box">
          <AlertCircle size={32} className="text-danger" />
          <p className="error-text">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={fetchStats}
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && stats && (
        <>
          <div className="kpi-grid">
            <StatKpiCard
              title={t('dashboard.kpiBooks')}
              value={stats.totalLivres}
              icon={BookOpen}
              subtitle={t('dashboard.kpiBooksSub')}
              highlight="forest"
              onClick={() => navigate('/livres')}
            />

            <StatKpiCard
              title={t('dashboard.kpiCategories')}
              value={stats.totalCategories}
              icon={FolderTree}
              subtitle={t('dashboard.kpiCategoriesSub')}
              onClick={() => navigate('/categories')}
            />

            <StatKpiCard
              title={t('dashboard.kpiAuteurs')}
              value={stats.totalAuteurs}
              icon={Users}
              subtitle={t('dashboard.kpiAuteursSub')}
              onClick={() => navigate('/auteurs')}
            />

            <StatKpiCard
              title={t('dashboard.kpiTags')}
              value={stats.totalTags}
              icon={Tag}
              subtitle={t('dashboard.kpiTagsSub')}
              onClick={() => navigate('/tags')}
            />

            <StatKpiCard
              title={t('dashboard.kpiEmprunts')}
              value={stats.empruntsEnCours}
              icon={BookOpenCheck}
              subtitle={t('dashboard.kpiEmpruntsSub', {
                total: stats.totalEmprunts,
              })}
              highlight={stats.empruntsEnCours > 0 ? 'warning' : 'default'}
              onClick={() => navigate('/emprunts')}
            />

            <StatKpiCard
              title={t('dashboard.kpiAchats')}
              value={stats.totalAchats}
              icon={ShoppingBag}
              subtitle={t('dashboard.kpiAchatsSub')}
              highlight="clay"
              onClick={() => navigate('/achats')}
            />
          </div>

          <div className="dashboard-tools-grid">
            <div className="card">
              <div className="form-header">
                <h3 className="form-title">{t('dashboard.quickTitle')}</h3>
                <p className="form-subtitle">{t('dashboard.quickSub')}</p>
              </div>

              <div className="quick-actions-grid">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowEmpruntModal(true)}
                >
                  <BookOpenCheck size={16} />
                  <span>{t('dashboard.newBorrow')}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowAchatModal(true)}
                >
                  <ShoppingBag size={16} />
                  <span>{t('dashboard.newOrder')}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowBookModal(true)}
                >
                  <PlusCircle size={16} />
                  <span>{t('dashboard.addBook')}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/livres')}
                >
                  <span>{t('dashboard.exploreCatalog')}</span>
                  <ArrowRight size={15} className="rtl-flip" />
                </button>
              </div>
            </div>

            <div className="card dashboard-reset-card">
              <div className="form-header">
                <h3 className="form-title">{t('dashboard.resetTitle')}</h3>
                <p className="form-subtitle">{t('dashboard.resetSub')}</p>
              </div>

              <button
                type="button"
                className="btn btn-danger"
                onClick={handleResetDatabase}
                disabled={resetting}
              >
                {resetting ? (
                  <>
                    <Loader2 size={16} className="spinning" />
                    <span>{t('dashboard.resetting')}</span>
                  </>
                ) : (
                  <>
                    <RotateCcw size={16} />
                    <span>{t('dashboard.resetBtn')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}

      {showEmpruntModal && (
        <EmpruntFormModal
          onClose={() => setShowEmpruntModal(false)}
          onEmpruntCreated={fetchStats}
        />
      )}

      {showAchatModal && (
        <AchatFormModal
          onClose={() => setShowAchatModal(false)}
          onAchatCreated={fetchStats}
        />
      )}

      {showBookModal && (
        <BookFormModal
          livre={{}}
          onClose={() => setShowBookModal(false)}
          onSaved={(savedBook) => {
            showToast(
              t('books.createdToast', { title: savedBook.titre }),
              'success'
            );
            fetchStats();
          }}
        />
      )}
    </div>
  );
}
