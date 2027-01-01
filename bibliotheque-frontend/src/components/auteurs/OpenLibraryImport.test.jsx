import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import OpenLibraryImport from './OpenLibraryImport';

describe('OpenLibraryImport (Recherche & Import)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('affiche la section Recherche & Import et permet de chercher puis enregistrer un auteur', async () => {
    const mockFetch = vi.fn((url, options) => {
      if (url.includes('/auteurs/external/search')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              openLibraryKey: 'OL107571A',
              nom: 'Victor Hugo',
              nationalite: 'Française',
              topWork: 'Les Misérables',
              workCount: 120,
              photoUrl: 'https://covers.openlibrary.org/a/olid/OL107571A-M.jpg',
              bio: 'Écrivain français.',
            },
          ],
        });
      }

      if (url.endsWith('/auteurs') && options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: 99,
            nom: 'Victor Hugo',
            nationalite: 'Française',
          }),
        });
      }

      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    vi.stubGlobal('fetch', mockFetch);

    const onAuteurImported = vi.fn();
    render(<OpenLibraryImport onAuteurImported={onAuteurImported} />);

    expect(screen.getByText('Rechercher & Importer un Auteur')).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Rechercher un auteur/i);
    fireEvent.change(input, { target: { value: 'Victor Hugo' } });
    fireEvent.click(screen.getByRole('button', { name: /Rechercher/i }));

    await waitFor(() => {
      expect(screen.getByText('Victor Hugo', { selector: 'h4' })).toBeInTheDocument();
    });

    const saveBtn = screen.getByRole('button', { name: /Enregistrer/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(onAuteurImported).toHaveBeenCalledWith(
        expect.objectContaining({ id: 99, nom: 'Victor Hugo' })
      );
    });

    expect(screen.getByRole('button', { name: /Enregistré/i })).toBeDisabled();
  });
});
