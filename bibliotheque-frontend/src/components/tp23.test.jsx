import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import BookCatalog from './livres/BookCatalog';
import EmpruntStatusBadge from './emprunts/EmpruntStatusBadge';
import AchatFormModal from './achats/AchatFormModal';
import Dashboard from './dashboard/Dashboard';
import Header from './layout/Header';
import { ToastProvider } from './ui/Toast';
import { LanguageProvider } from '../i18n/LanguageContext';

describe('TP Partie 2 & 3', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('EmpruntStatusBadge affiche Rendu, En cours et En retard selon les dates', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    const tomorrow = new Date(Date.now() + 86400000).toISOString();

    const { rerender } = render(
      <EmpruntStatusBadge emprunt={{ statut: 'RENDU', dateRetourPrevue: yesterday }} />
    );
    expect(screen.getByText('Rendu')).toBeInTheDocument();

    rerender(
      <EmpruntStatusBadge emprunt={{ statut: 'EN_COURS', dateRetourPrevue: tomorrow }} />
    );
    expect(screen.getByText('En cours')).toBeInTheDocument();

    rerender(
      <EmpruntStatusBadge emprunt={{ statut: 'EN_COURS', dateRetourPrevue: yesterday }} />
    );
    expect(screen.getByText('En retard')).toBeInTheDocument();
  });

  it('AchatFormModal calcule automatiquement le total en direct', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (url.endsWith('/livres')) {
          return Promise.resolve({
            ok: true,
            json: async () => [
              { id: 1, titre: 'Clean Code', prix: 25.5, stockAchat: 5 },
            ],
          });
        }
        return Promise.reject(new Error(`Unexpected fetch: ${url}`));
      })
    );

    render(
      <ToastProvider>
        <AchatFormModal initialLivreId={1} onClose={vi.fn()} />
      </ToastProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Prix unitaire')).toBeInTheDocument();
    });

    const qteInput = screen.getByLabelText(/Quantité/i);
    fireEvent.change(qteInput, { target: { value: '3' } });

    expect(screen.getByText('76.50 €')).toBeInTheDocument();
  });

  it('BookCatalog charge les livres paginés et affiche la pagination', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (url.includes('/categories')) {
          return Promise.resolve({ ok: true, json: async () => [{ id: 1, nom: 'Informatique', nombreLivres: 2 }] });
        }
        if (url.includes('/tags')) {
          return Promise.resolve({ ok: true, json: async () => [{ id: 1, nom: 'React', couleur: '#0ea5e9' }] });
        }
        if (url.includes('/livres')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              total: 8,
              page: 1,
              limit: 6,
              totalPages: 2,
              data: [
                {
                  id: 10,
                  titre: 'The Road to React',
                  isbn: '978-1720046578',
                  prix: 34.99,
                  stockAchat: 4,
                  stockEmprunt: 2,
                  anneePublication: 2024,
                  auteur: { id: 1, nom: 'Robin Wieruch' },
                  categorie: { id: 1, nom: 'Informatique' },
                  tags: [{ id: 1, nom: 'React', couleur: '#0ea5e9' }],
                },
              ],
            }),
          });
        }
        return Promise.reject(new Error(`Unexpected fetch: ${url}`));
      })
    );

    render(
      <ToastProvider>
        <BookCatalog />
      </ToastProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('The Road to React')).toBeInTheDocument();
    });
    expect(screen.getByText(/Total : 8 livres/i)).toBeInTheDocument();
  });

  it('Dashboard affiche les KPI statistiques depuis /api/seed/stats', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (url.endsWith('/seed/stats')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              totalLivres: 12,
              totalCategories: 4,
              totalAuteurs: 5,
              totalTags: 6,
              totalEmprunts: 9,
              empruntsEnCours: 3,
              totalAchats: 7,
            }),
          });
        }
        return Promise.reject(new Error(`Unexpected fetch: ${url}`));
      })
    );

    render(
      <MemoryRouter>
        <ToastProvider>
          <Dashboard />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('12')).toBeInTheDocument();
    });
    expect(screen.getByText('Emprunts en Cours')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('Header permet de basculer entre Français (LTR) et Arabe (RTL)', async () => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: true, json: async () => ({ status: 'OK' }) }))
    );

    render(
      <LanguageProvider>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </LanguageProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Serveur en ligne')).toBeInTheDocument();
    });

    const langBtn = screen.getByRole('button', { name: /Passer en arabe/i });
    expect(document.documentElement.lang).toBe('fr');
    expect(document.documentElement.dir).toBe('ltr');
    expect(screen.getByAltText('SAFHA')).toBeInTheDocument();
    expect(screen.getByText('Accueil')).toBeInTheDocument();

    fireEvent.click(langBtn);

    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByAltText('صفحة')).toBeInTheDocument();
    expect(screen.getByText('الرئيسية')).toBeInTheDocument();
    expect(screen.getByText('Français')).toBeInTheDocument();
  });
});
