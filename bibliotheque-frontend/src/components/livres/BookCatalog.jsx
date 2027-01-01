import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  PlusCircle,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import BookFilters from './BookFilters';
import BookGrid from './BookGrid';
import BookPagination from './BookPagination';
import BookDetailModal from './BookDetailModal';
import BookFormModal from './BookFormModal';
import EmpruntFormModal from '../emprunts/EmpruntFormModal';
import AchatFormModal from '../achats/AchatFormModal';
import { useToast } from '../ui/Toast';
import { useLanguage } from '../../i18n/LanguageContext';

export default function BookCatalog() {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [livres, setLivres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedAuteurId, setSelectedAuteurId] = useState('');
  const [selectedAuteurName, setSelectedAuteurName] = useState('');
  const [dispoAchat, setDispoAchat] = useState(false);
  const [dispoEmprunt, setDispoEmprunt] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [detailLivreId, setDetailLivreId] = useState(null);
  const [formLivre, setFormLivre] = useState(null);
  const [borrowLivre, setBorrowLivre] = useState(null);
  const [buyLivre, setBuyLivre] = useState(null);

  const fetchLivres = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('q', search.trim());
      if (selectedCategory) params.append('categorieId', selectedCategory);
      if (selectedTag) params.append('tag', selectedTag);
      if (selectedAuteurId) params.append('auteurId', selectedAuteurId);
      if (dispoAchat) params.append('disponibleAchat', 'true');
      if (dispoEmprunt) params.append('disponibleEmprunt', 'true');
      params.append('sortBy', sortBy);
      params.append('order', order);
      params.append('page', String(page));
      params.append('limit', String(limit));

      const res = await fetch(`${API_BASE_URL}/livres?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`Erreur ${res.status} lors du chargement des livres`);
      }

      const data = await res.json();
      if (Array.isArray(data)) {
        setLivres(data);
        setTotal(data.length);
        setTotalPages(1);
      } else {
        setLivres(data.data || []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [
    search,
    selectedCategory,
    selectedTag,
    selectedAuteurId,
    dispoAchat,
    dispoEmprunt,
    sortBy,
    order,
    page,
    limit,
  ]);

  useEffect(() => {
    fetchLivres();
  }, [fetchLivres]);

  useEffect(() => {
    setPage(1);
  }, [
    search,
    selectedCategory,
    selectedTag,
    selectedAuteurId,
    dispoAchat,
    dispoEmprunt,
    sortBy,
    order,
    limit,
  ]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedTag('');
    setSelectedAuteurId('');
    setSelectedAuteurName('');
    setDispoAchat(false);
    setDispoEmprunt(false);
    setSortBy('createdAt');
    setOrder('desc');
    setPage(1);
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/livres/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la suppression');
      }
      showToast(t('books.deletedToast'), 'success');
      fetchLivres();
    } catch (err) {
      showToast(`Erreur : ${err.message}`, 'error');
    }
  };

  const handleSaved = (savedBook, wasEditing) => {
    showToast(
      wasEditing
        ? t('books.updatedToast', { title: savedBook.titre })
        : t('books.createdToast', { title: savedBook.titre }),
      'success'
    );
    fetchLivres();
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <BookOpen size={26} className="section-title-icon" />
            {t('books.title')}
          </h2>
          <p className="section-subtitle">{t('books.subtitle')}</p>
        </div>

        <div className="section-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchLivres}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spinning' : ''} />
            <span>{t('common.refresh')}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setFormLivre({})}
          >
            <PlusCircle size={16} />
            <span>{t('books.addBook')}</span>
          </button>
        </div>
      </div>

      <BookFilters
        search={search}
        onSearchChange={setSearch}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedTag={selectedTag}
        onTagChange={setSelectedTag}
        selectedAuteurName={selectedAuteurName}
        onClearAuteur={() => {
          setSelectedAuteurId('');
          setSelectedAuteurName('');
        }}
        dispoAchat={dispoAchat}
        onDispoAchatChange={setDispoAchat}
        dispoEmprunt={dispoEmprunt}
        onDispoEmpruntChange={setDispoEmprunt}
        sortBy={sortBy}
        order={order}
        onSortChange={(newSortBy, newOrder) => {
          setSortBy(newSortBy);
          setOrder(newOrder);
        }}
        onReset={handleResetFilters}
      />

      {loading && (
        <div className="state-box loading-box">
          <Loader2 size={32} className="spinning text-primary" />
          <p>{t('books.loading')}</p>
        </div>
      )}

      {error && (
        <div className="state-box error-box">
          <AlertCircle size={32} className="text-danger" />
          <p className="error-text">{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={fetchLivres}
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <BookGrid
            livres={livres}
            onViewDetails={(id) => setDetailLivreId(id)}
            onEdit={(livre) => setFormLivre(livre)}
            onDelete={handleDelete}
            onBorrow={(livre) => setBorrowLivre(livre)}
            onBuy={(livre) => setBuyLivre(livre)}
          />

          <BookPagination
            currentPage={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
          />
        </>
      )}

      {detailLivreId && (
        <BookDetailModal
          livreId={detailLivreId}
          onClose={() => setDetailLivreId(null)}
          onFilterByAuthor={(auteur) => {
            setSelectedAuteurId(String(auteur.id));
            setSelectedAuteurName(auteur.nom);
          }}
          onBorrow={(livre) => setBorrowLivre(livre)}
          onBuy={(livre) => setBuyLivre(livre)}
        />
      )}

      {formLivre !== null && (
        <BookFormModal
          livre={formLivre}
          onClose={() => setFormLivre(null)}
          onSaved={handleSaved}
        />
      )}

      {borrowLivre && (
        <EmpruntFormModal
          initialLivreId={borrowLivre.id}
          onClose={() => setBorrowLivre(null)}
          onEmpruntCreated={fetchLivres}
        />
      )}

      {buyLivre && (
        <AchatFormModal
          initialLivreId={buyLivre.id}
          onClose={() => setBuyLivre(null)}
          onAchatCreated={fetchLivres}
        />
      )}
    </div>
  );
}
