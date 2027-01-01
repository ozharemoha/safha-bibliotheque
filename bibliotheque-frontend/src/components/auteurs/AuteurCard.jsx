import React, { useState } from 'react';
import { Globe, BookOpen, Trash2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';

export default function AuteurCard({ auteur, onDelete }) {
  const { t } = useLanguage();
  const [imgError, setImgError] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showFullBio, setShowFullBio] = useState(false);

  const handleDelete = async () => {
    const confirmation = window.confirm(
      t('auteurs.deleteConfirm', { name: auteur.nom })
    );
    if (!confirmation) return;

    setDeleting(true);
    try {
      await onDelete(auteur.id);
    } finally {
      setDeleting(false);
    }
  };

  const photoSource = imgError || !auteur.photoUrl ? FALLBACK_PHOTO : auteur.photoUrl;

  const bio = auteur.bio || t('auteurs.noBio');
  const bioIsLong = bio.length > 120;
  const displayedBio = showFullBio || !bioIsLong ? bio : `${bio.substring(0, 120)}...`;

  return (
    <div className="card auteur-card">
      <div className="auteur-photo-container">
        <img
          src={photoSource}
          alt={auteur.nom}
          className="auteur-photo"
          onError={() => setImgError(true)}
          loading="lazy"
        />
        <div className="auteur-photo-overlay">
          <span className="count-badge photo-badge">
            <BookOpen size={13} />
            <span>
              {auteur.nombreLivres ?? 0} {t('common.booksCount')}
            </span>
          </span>
        </div>
      </div>

      <div className="card-header">
        <div>
          <h3 className="card-title auteur-name">{auteur.nom}</h3>
          {auteur.nationalite ? (
            <span className="auteur-nationality">
              <Globe size={13} />
              {auteur.nationalite}
            </span>
          ) : (
            <span className="auteur-nationality text-muted">
              <Globe size={13} /> {t('auteurs.nationalityMissing')}
            </span>
          )}
        </div>

        <button
          onClick={handleDelete}
          disabled={deleting}
          className="btn-icon-danger"
          title={t('common.delete')}
          aria-label={t('common.delete')}
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="card-body">
        <p className="auteur-bio">
          {displayedBio}{' '}
          {bioIsLong && (
            <button
              type="button"
              className="bio-toggle-btn"
              onClick={() => setShowFullBio(!showFullBio)}
            >
              {showFullBio ? t('auteurs.readLess') : t('auteurs.readMore')}
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
