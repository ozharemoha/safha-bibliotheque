import React, { useState, useEffect } from 'react';
import { UserPlus, Loader2, Image as ImageIcon } from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { useLanguage } from '../../i18n/LanguageContext';

export default function AuteurForm({ onAuteurCreated, initialData }) {
  const { t } = useLanguage();
  const [nom, setNom] = useState('');
  const [nationalite, setNationalite] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (initialData) {
      setNom(initialData.nom || '');
      setNationalite(initialData.nationalite || '');
      setPhotoUrl(initialData.photoUrl || '');
      setBio(initialData.bio || '');
    }
  }, [initialData]);

  const samplePhotos = [
    { label: '1', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
    { label: '2', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80' },
    { label: '3', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80' },
    { label: '4', url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const nomTrimmed = nom.trim();
    if (!nomTrimmed) {
      setError(t('books.requiredFields'));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auteurs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: nomTrimmed,
          nationalite: nationalite.trim() || undefined,
          photoUrl: photoUrl.trim() || undefined,
          bio: bio.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'enregistrement de l'auteur");
      }

      setNom('');
      setNationalite('');
      setPhotoUrl('');
      setBio('');
      setSuccess(t('auteurs.createdMsg', { name: data.nom }));

      if (onAuteurCreated) {
        onAuteurCreated(data);
      }

      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-card">
      <div className="form-header">
        <h3 className="form-title">
          <UserPlus size={20} className="form-title-icon" />
          {t('auteurs.formTitle')}
        </h3>
        <p className="form-subtitle">{t('auteurs.formSubtitle')}</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="app-form">
        <div className="form-row">
          <div className="form-group flex-2">
            <label htmlFor="auteur-nom" className="form-label">
              {t('auteurs.fullName')} <span className="required">*</span>
            </label>
            <input
              id="auteur-nom"
              type="text"
              className="form-input"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group flex-1">
            <label htmlFor="auteur-nat" className="form-label">
              {t('auteurs.nationality')}
            </label>
            <input
              id="auteur-nat"
              type="text"
              className="form-input"
              value={nationalite}
              onChange={(e) => setNationalite(e.target.value)}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="auteur-photo" className="form-label">
            {t('auteurs.photoUrl')}{' '}
            <span className="label-hint">{t('common.optional')}</span>
          </label>
          <div className="input-with-samples">
            <input
              id="auteur-photo"
              type="url"
              className="form-input"
              placeholder="https://images.unsplash.com/photo-..."
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              disabled={submitting}
            />
            <div className="photo-samples">
              <span className="sample-label">
                <ImageIcon size={12} /> {t('auteurs.samples')}
              </span>
              {samplePhotos.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn-sample-photo"
                  onClick={() => setPhotoUrl(s.url)}
                >
                  #{s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="auteur-bio" className="form-label">
            {t('auteurs.bio')}{' '}
            <span className="label-hint">{t('common.optional')}</span>
          </label>
          <textarea
            id="auteur-bio"
            rows="3"
            className="form-textarea"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={submitting || !nom.trim()}
            className="btn btn-primary"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="spinning" />
                {t('auteurs.creating')}
              </>
            ) : (
              <>
                <UserPlus size={16} />
                {t('auteurs.submit')}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
