import React from 'react';
import { BookOpen } from 'lucide-react';
import BookCard from './BookCard';
import { useLanguage } from '../../i18n/LanguageContext';

export default function BookGrid({
  livres,
  onViewDetails,
  onEdit,
  onDelete,
  onBorrow,
  onBuy,
}) {
  const { t } = useLanguage();

  if (!livres || livres.length === 0) {
    return (
      <div className="state-box empty-box">
        <BookOpen size={42} className="text-muted" />
        <p>{t('books.empty')}</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {livres.map((livre) => (
        <BookCard
          key={livre.id}
          livre={livre}
          onViewDetails={onViewDetails}
          onEdit={onEdit}
          onDelete={onDelete}
          onBorrow={onBorrow}
          onBuy={onBuy}
        />
      ))}
    </div>
  );
}
