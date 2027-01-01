import React, { useState, useEffect } from 'react';
import {
  Search,
  RotateCcw,
  SlidersHorizontal,
  ArrowUpDown,
  Tag as TagIcon,
  X,
} from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { getContrastColor } from '../../utils/colors';
import { useLanguage } from '../../i18n/LanguageContext';

export default function BookFilters({
  search,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedTag,
  onTagChange,
  selectedAuteurName,
  onClearAuteur,
  dispoAchat,
  onDispoAchatChange,
  dispoEmprunt,
  onDispoEmpruntChange,
  sortBy,
  order,
  onSortChange,
  onReset,
}) {
  const { t } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    const loadRefs = async () => {
      try {
        const [catRes, tagRes] = await Promise.all([
          fetch(`${API_BASE_URL}/categories`),
          fetch(`${API_BASE_URL}/tags`),
        ]);
        if (catRes.ok) {
          const catData = await catRes.json();
          setCategories(Array.isArray(catData) ? catData : []);
        }
        if (tagRes.ok) {
          const tagData = await tagRes.json();
          setTags(Array.isArray(tagData) ? tagData : []);
        }
      } catch (err) {
        console.warn('Erreur lors du chargement des filtres:', err);
      }
    };
    loadRefs();
  }, []);

  const currentSortValue = `${sortBy}:${order}`;

  const handleSortSelect = (e) => {
    const [newSortBy, newOrder] = e.target.value.split(':');
    onSortChange(newSortBy, newOrder);
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(selectedCategory) ||
    Boolean(selectedTag) ||
    Boolean(selectedAuteurName) ||
    dispoAchat ||
    dispoEmprunt ||
    sortBy !== 'createdAt' ||
    order !== 'desc';

  return (
    <div className="card filters-card">
      <div className="filters-top-row">
        <div className="search-input-wrapper filters-search-box">
          <Search size={17} className="search-icon" />
          <input
            type="search"
            className="search-input"
            placeholder={t('books.searchPlaceholder')}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label={t('books.searchPlaceholder')}
          />
        </div>

        <div className="filter-select-group">
          <SlidersHorizontal size={15} className="text-muted" />
          <select
            className="form-select"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label={t('books.allCategories')}
          >
            <option value="">{t('books.allCategories')}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nom} ({cat.nombreLivres ?? 0})
              </option>
            ))}
          </select>
        </div>

        <div className="filter-select-group">
          <ArrowUpDown size={15} className="text-muted" />
          <select
            className="form-select"
            value={currentSortValue}
            onChange={handleSortSelect}
          >
            <option value="createdAt:desc">{t('books.sortRecent')}</option>
            <option value="prix:asc">{t('books.sortPriceAsc')}</option>
            <option value="prix:desc">{t('books.sortPriceDesc')}</option>
            <option value="titre:asc">{t('books.sortTitleAsc')}</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onReset}
          >
            <RotateCcw size={14} />
            <span>{t('books.clearFilters')}</span>
          </button>
        )}
      </div>

      <div className="filters-bottom-row">
        <div className="filter-tags-group">
          <span className="filter-group-label">
            <TagIcon size={13} /> {t('books.tagsLabel')}
          </span>
          <div className="filter-tags-list">
            {tags.map((tag) => {
              const isSelected = String(selectedTag) === String(tag.id);
              const textColor = getContrastColor(tag.couleur);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onTagChange(isSelected ? '' : String(tag.id))}
                  className={`filter-tag-pill ${isSelected ? 'selected' : ''}`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: tag.couleur,
                          color: textColor,
                          borderColor: '#1c221e',
                        }
                      : undefined
                  }
                >
                  <span
                    className="filter-tag-dot"
                    style={{ backgroundColor: tag.couleur }}
                  />
                  <span>{tag.nom}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="filter-checkboxes-group">
          <label className="filter-checkbox-label">
            <input
              type="checkbox"
              checked={dispoAchat}
              onChange={(e) => onDispoAchatChange(e.target.checked)}
            />
            <span>{t('books.dispoAchat')}</span>
          </label>

          <label className="filter-checkbox-label">
            <input
              type="checkbox"
              checked={dispoEmprunt}
              onChange={(e) => onDispoEmpruntChange(e.target.checked)}
            />
            <span>{t('books.dispoEmprunt')}</span>
          </label>
        </div>
      </div>

      {selectedAuteurName && (
        <div className="active-author-filter-bar">
          <span>
            {t('books.filteredByAuthor')} <strong>{selectedAuteurName}</strong>
          </span>
          <button
            type="button"
            className="btn-link-clear"
            onClick={onClearAuteur}
          >
            <X size={14} /> {t('books.removeFilter')}
          </button>
        </div>
      )}
    </div>
  );
}
