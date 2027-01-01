import React, { useState } from 'react';
import {
  Search,
  Save,
  BookOpen,
  Sparkles,
  Loader2,
  AlertCircle,
  Check,
  Globe,
  Edit3,
} from 'lucide-react';
import { API_BASE_URL } from '../../api/apiConfig';
import { useLanguage } from '../../i18n/LanguageContext';

const POPULAR_SUGGESTIONS = [
  'Victor Hugo',
  'Albert Camus',
  'Agatha Christie',
  'George Orwell',
  'J.K. Rowling',
  'Gabriel García Márquez',
  'Naguib Mahfouz',
  'Stephen King',
];

export default function OpenLibraryImport({
  onAuteurImported,
  onFillForm,
  existingAuteurs = [],
}) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savingKey, setSavingKey] = useState(null);
  const [savedKeys, setSavedKeys] = useState(new Set());
  const [notification, setNotification] = useState(null);

  const handleSearch = async (searchTerm) => {
    const term = (searchTerm ?? query).trim();
    if (!term) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const res = await fetch(
        `${API_BASE_URL}/auteurs/external/search?q=${encodeURIComponent(term)}`
      );
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      } else {
        const directRes = await fetch(
          `https://openlibrary.org/search/authors.json?q=${encodeURIComponent(term)}&limit=10`
        );
        if (!directRes.ok) {
          throw new Error("Erreur lors de la recherche d'auteurs");
        }
        const directData = await directRes.json();
        const formatted = (directData.docs || []).map((doc) => ({
          openLibraryKey: doc.key,
          nom: doc.name,
          birthDate: doc.birth_date || null,
          deathDate: doc.death_date || null,
          topWork: doc.top_work || null,
          workCount: doc.work_count || 0,
          photoUrl: doc.key
            ? `https://covers.openlibrary.org/a/olid/${doc.key}-M.jpg`
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          bio: doc.top_work
            ? `Auteur(e) de « ${doc.top_work} ».`
            : 'Auteur(e) répertorié(e) dans le catalogue.',
          nationalite: 'Internationale',
        }));
        setResults(formatted);
      }
    } catch (err) {
      setError(err.message || 'Erreur lors de la recherche des auteurs');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (author, key) => {
    setSavingKey(key);
    try {
      const response = await fetch(`${API_BASE_URL}/auteurs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: author.nom,
          nationalite: author.nationalite || 'Internationale',
          photoUrl: author.photoUrl,
          bio:
            author.bio ||
            (author.topWork ? `Auteur(e) de « ${author.topWork} »` : undefined),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Échec de l'enregistrement");
      }

      const created = await response.json();
      setSavedKeys((prev) => new Set(prev).add(key));
      setNotification(t('auteurs.createdMsg', { name: created.nom }));

      if (onAuteurImported) {
        onAuteurImported(created);
      }

      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      alert(`Erreur : ${err.message}`);
    } finally {
      setSavingKey(null);
    }
  };

  const isAlreadyRegistered = (author, key) => {
    if (savedKeys.has(key)) return true;
    const normalizedName = author.nom?.trim().toLowerCase();
    return existingAuteurs.some(
      (a) => a.nom?.trim().toLowerCase() === normalizedName
    );
  };

  return (
    <div className="openlibrary-container">
      <div className="openlibrary-header">
        <div className="openlibrary-badge">
          <Search size={15} />
          <span>{t('auteurs.searchBadge')}</span>
        </div>
        <h3 className="openlibrary-title">{t('auteurs.searchTitle')}</h3>
        <p className="openlibrary-subtitle">{t('auteurs.searchSubtitle')}</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
        className="openlibrary-search-form"
      >
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder={t('auteurs.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => {
                setQuery('');
                setResults([]);
                setHasSearched(false);
                setError(null);
              }}
              aria-label="Clear"
            >
              ×
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="btn btn-primary search-submit-btn"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="spinning" />
              <span>{t('auteurs.searching')}</span>
            </>
          ) : (
            <>
              <Search size={16} />
              <span>{t('auteurs.searchBtn')}</span>
            </>
          )}
        </button>
      </form>

      <div className="openlibrary-suggestions">
        <span className="suggestions-label">{t('auteurs.quickSuggestions')}</span>
        <div className="suggestions-tags">
          {POPULAR_SUGGESTIONS.map((name) => (
            <button
              key={name}
              type="button"
              className="suggestion-tag"
              onClick={() => {
                setQuery(name);
                handleSearch(name);
              }}
            >
              <Sparkles size={12} />
              {name}
            </button>
          ))}
        </div>
      </div>

      {notification && (
        <div className="alert alert-success openlibrary-alert">
          <Check size={18} />
          <span>{notification}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error openlibrary-alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {!hasSearched && !loading && (
        <div className="state-box empty-box">
          <Search size={36} className="text-muted" />
          <p>{t('auteurs.initialPrompt')}</p>
          <p className="text-sm text-muted">{t('auteurs.initialSubPrompt')}</p>
        </div>
      )}

      {hasSearched && !loading && !error && (
        <>
          <div className="openlibrary-results-meta">
            <h4>
              <BookOpen size={16} className="text-primary" />{' '}
              {t('auteurs.resultsCount', { count: results.length, query })}
            </h4>
          </div>

          {results.length === 0 ? (
            <div className="state-box empty-box">
              <Search size={36} className="text-muted" />
              <p>{t('auteurs.noResults', { query })}</p>
            </div>
          ) : (
            <div className="openlibrary-grid">
              {results.map((author, index) => {
                const key = author.openLibraryKey || `${author.nom}-${index}`;
                const isSaved = isAlreadyRegistered(author, key);
                const isSaving = savingKey === key;

                return (
                  <div key={key} className="card openlibrary-card">
                    <div className="openlibrary-card-img-wrapper">
                      <img
                        src={author.photoUrl}
                        alt={author.nom}
                        className="openlibrary-card-img"
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
                        }}
                        loading="lazy"
                      />
                      {author.workCount > 0 && (
                        <span className="count-badge openlibrary-work-badge">
                          <BookOpen size={12} />
                          {t('auteurs.worksCount', { count: author.workCount })}
                        </span>
                      )}
                    </div>

                    <div className="openlibrary-card-body">
                      <h4 className="openlibrary-card-name">{author.nom}</h4>

                      {author.topWork && (
                        <p className="openlibrary-top-work">
                          ⭐ <strong>{t('auteurs.topWorkLabel')}</strong>{' '}
                          {author.topWork}
                        </p>
                      )}

                      {author.bio && (
                        <p className="openlibrary-card-bio">{author.bio}</p>
                      )}

                      <div className="openlibrary-card-meta">
                        <span className="openlibrary-badge-nat">
                          <Globe size={12} />{' '}
                          {author.nationalite || 'Internationale'}
                        </span>
                        {author.birthDate && (
                          <span className="openlibrary-dates">
                            {author.birthDate}{' '}
                            {author.deathDate ? `- ${author.deathDate}` : ''}
                          </span>
                        )}
                      </div>

                      <div className="openlibrary-card-actions">
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            isSaved ? 'btn-success' : 'btn-primary'
                          }`}
                          disabled={isSaved || isSaving}
                          onClick={() => handleSave(author, key)}
                        >
                          {isSaving ? (
                            <>
                              <Loader2 size={14} className="spinning" />
                              <span>{t('auteurs.savingBtn')}</span>
                            </>
                          ) : isSaved ? (
                            <>
                              <Check size={14} />
                              <span>{t('auteurs.savedBtn')}</span>
                            </>
                          ) : (
                            <>
                              <Save size={14} />
                              <span>{t('auteurs.saveBtn')}</span>
                            </>
                          )}
                        </button>

                        {onFillForm && (
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => onFillForm(author)}
                          >
                            <Edit3 size={14} />
                            <span>{t('auteurs.editBtn')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
