import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function BookPagination({
  currentPage,
  totalPages,
  total = 0,
  limit = 6,
  onPageChange,
  onLimitChange,
}) {
  const { t } = useLanguage();
  const safeTotalPages = Math.max(1, totalPages || 1);
  const pages = Array.from({ length: safeTotalPages }, (_, idx) => idx + 1);

  return (
    <div className="pagination-bar">
      <div className="pagination-status">
        <span>
          {t('books.pageStatus', {
            current: currentPage,
            totalPages: safeTotalPages,
            total,
          })}
        </span>
        {onLimitChange && (
          <label className="pagination-limit-label">
            <span>{t('books.perPage')}</span>
            <select
              className="form-select pagination-limit-select"
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
            >
              <option value={6}>6</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
            </select>
          </label>
        )}
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft size={15} className="rtl-flip" />
          <span>{t('books.prev')}</span>
        </button>

        <div className="pagination-numbers">
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              className={`pagination-page-btn ${p === currentPage ? 'active' : ''}`}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={currentPage >= safeTotalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <span>{t('books.next')}</span>
          <ChevronRight size={15} className="rtl-flip" />
        </button>
      </div>
    </div>
  );
}
