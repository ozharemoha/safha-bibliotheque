export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'API Bibliothèque Pédagogique (React & Vite)',
    version: '1.0.0',
    description: `
API REST complète et sans authentification pour la gestion d'une bibliothèque en ligne.
Idéale pour apprendre et pratiquer React avec Vite (CRUD, pagination, filtres, recherche, relations et formulaires).
    `,
    contact: {
      name: 'Support Pédagogique React',
    },
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Serveur de développement local',
    },
  ],
  tags: [
    { name: 'Livres', description: 'Gestion du catalogue des livres (achat & emprunt)' },
    { name: 'Catégories', description: 'Gestion des catégories de livres' },
    { name: 'Tags', description: 'Étiquettes et badges pour les livres' },
    { name: 'Auteurs', description: 'Biographies et profils des auteurs' },
    { name: 'Emprunts', description: 'Suivi des emprunts et retours avec gestion de stock' },
    { name: 'Achats', description: 'Commandes de livres et décrémentation des stocks' },
    { name: 'Seed & Démo', description: 'Statistiques et réinitialisation des données de test' },
  ],
  paths: {
    '/api/livres': {
      get: {
        tags: ['Livres'],
        summary: 'Lister tous les livres avec filtres et recherche',
        parameters: [
          { name: 'q', in: 'query', description: 'Recherche par mot-clé (titre ou résumé)', schema: { type: 'string' } },
          { name: 'categorieId', in: 'query', description: 'Filtrer par identifiant de catégorie', schema: { type: 'integer' } },
          { name: 'auteurId', in: 'query', description: 'Filtrer par identifiant d\'auteur', schema: { type: 'integer' } },
          { name: 'tag', in: 'query', description: 'Filtrer par nom ou ID de tag', schema: { type: 'string' } },
          { name: 'disponibleAchat', in: 'query', description: 'Afficher uniquement les livres en stock à l\'achat (true)', schema: { type: 'boolean' } },
          { name: 'disponibleEmprunt', in: 'query', description: 'Afficher uniquement les livres disponibles à l\'emprunt (true)', schema: { type: 'boolean' } },
          { name: 'minPrix', in: 'query', description: 'Prix minimum', schema: { type: 'number' } },
          { name: 'maxPrix', in: 'query', description: 'Prix maximum', schema: { type: 'number' } },
          { name: 'sortBy', in: 'query', description: 'Champ de tri (prix, titre, anneePublication, createdAt)', schema: { type: 'string', default: 'createdAt' } },
          { name: 'order', in: 'query', description: 'Ordre de tri (asc ou desc)', schema: { type: 'string', default: 'desc' } },
          { name: 'page', in: 'query', description: 'Numéro de page pour pagination', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', description: 'Nombre d\'éléments par page', schema: { type: 'integer', default: 10 } },
        ],
        responses: {
          200: {
            description: 'Liste des livres récupérée avec succès',
          },
        },
      },
      post: {
        tags: ['Livres'],
        summary: 'Créer un nouveau livre',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['titre', 'resume', 'isbn', 'prix', 'categorieId', 'auteurId'],
                properties: {
                  titre: { type: 'string', example: 'Apprendre React et TypeScript' },
                  resume: { type: 'string', example: 'Guide complet pour construire des interfaces dynamiques.' },
                  isbn: { type: 'string', example: '978-2000000001' },
                  prix: { type: 'number', example: 29.99 },
                  stockAchat: { type: 'integer', example: 10 },
                  stockEmprunt: { type: 'integer', example: 4 },
                  imageCouverture: { type: 'string', example: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c' },
                  anneePublication: { type: 'integer', example: 2024 },
                  categorieId: { type: 'integer', example: 1 },
                  auteurId: { type: 'integer', example: 1 },
                  tagIds: { type: 'array', items: { type: 'integer' }, example: [1, 2] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Livre créé avec succès' },
          400: { description: 'Données invalides ou champs obligatoires manquants' },
          409: { description: 'ISBN déjà existant' },
        },
      },
    },
    '/api/livres/{id}': {
      get: {
        tags: ['Livres'],
        summary: 'Obtenir les détails d\'un livre par son ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Détails du livre' },
          404: { description: 'Livre non trouvé' },
        },
      },
      put: {
        tags: ['Livres'],
        summary: 'Mettre à jour un livre existant',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  titre: { type: 'string' },
                  resume: { type: 'string' },
                  prix: { type: 'number' },
                  stockAchat: { type: 'integer' },
                  stockEmprunt: { type: 'integer' },
                  tagIds: { type: 'array', items: { type: 'integer' } },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Livre mis à jour' },
          404: { description: 'Livre non trouvé' },
        },
      },
      delete: {
        tags: ['Livres'],
        summary: 'Supprimer un livre',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Livre supprimé' },
          404: { description: 'Livre non trouvé' },
        },
      },
    },
    '/api/categories': {
      get: {
        tags: ['Catégories'],
        summary: 'Lister toutes les catégories',
        responses: { 200: { description: 'Liste des catégories' } },
      },
      post: {
        tags: ['Catégories'],
        summary: 'Créer une catégorie',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nom'],
                properties: {
                  nom: { type: 'string', example: 'Intelligence Artificielle' },
                  description: { type: 'string', example: 'Ouvrages sur le Machine Learning et les LLMs' },
                  slug: { type: 'string', example: 'intelligence-artificielle' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Catégorie créée' } },
      },
    },
    '/api/tags': {
      get: {
        tags: ['Tags'],
        summary: 'Lister tous les tags',
        responses: { 200: { description: 'Liste des tags' } },
      },
      post: {
        tags: ['Tags'],
        summary: 'Créer un tag',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nom'],
                properties: {
                  nom: { type: 'string', example: 'TypeScript' },
                  couleur: { type: 'string', example: '#3178C6' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Tag créé' } },
      },
    },
    '/api/auteurs': {
      get: {
        tags: ['Auteurs'],
        summary: 'Lister tous les auteurs',
        responses: { 200: { description: 'Liste des auteurs' } },
      },
      post: {
        tags: ['Auteurs'],
        summary: 'Créer un auteur',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nom'],
                properties: {
                  nom: { type: 'string', example: 'Dan Abramov' },
                  bio: { type: 'string', example: 'Co-créateur de Redux et membre historique de l\'équipe React.' },
                  photoUrl: { type: 'string', example: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb' },
                  nationalite: { type: 'string', example: 'Russe / Britannique' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Auteur créé' } },
      },
    },
    '/api/emprunts': {
      get: {
        tags: ['Emprunts'],
        summary: 'Lister tous les emprunts',
        parameters: [
          { name: 'statut', in: 'query', description: 'Filtrer par statut (EN_COURS, RENDU)', schema: { type: 'string' } },
          { name: 'emailEmprunteur', in: 'query', schema: { type: 'string' } },
          { name: 'livreId', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Liste des emprunts' } },
      },
      post: {
        tags: ['Emprunts'],
        summary: 'Emprunter un livre (décrémente le stock d\'emprunt)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['livreId', 'nomEmprunteur', 'emailEmprunteur'],
                properties: {
                  livreId: { type: 'integer', example: 1 },
                  nomEmprunteur: { type: 'string', example: 'Alice Dupont' },
                  emailEmprunteur: { type: 'string', example: 'alice.dupont@etudiant.fr' },
                  dureeJours: { type: 'integer', default: 14, example: 14 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Emprunt enregistré avec succès' },
          400: { description: 'Stock d\'emprunt épuisé ou données invalides' },
        },
      },
    },
    '/api/emprunts/{id}/retour': {
      patch: {
        tags: ['Emprunts'],
        summary: 'Retourner un livre emprunté (réincrémente le stock d\'emprunt)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Livre retourné et stock réincrémenté' },
          400: { description: 'L\'emprunt a déjà été retourné' },
          404: { description: 'Emprunt non trouvé' },
        },
      },
    },
    '/api/achats': {
      get: {
        tags: ['Achats'],
        summary: 'Lister l\'historique des achats',
        parameters: [
          { name: 'livreId', in: 'query', schema: { type: 'integer' } },
          { name: 'emailClient', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Historique des achats' } },
      },
      post: {
        tags: ['Achats'],
        summary: 'Acheter un livre (décrémente le stock d\'achat et calcule le total)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['livreId', 'nomClient', 'emailClient'],
                properties: {
                  livreId: { type: 'integer', example: 1 },
                  nomClient: { type: 'string', example: 'Bob Martin' },
                  emailClient: { type: 'string', example: 'bob.martin@gmail.com' },
                  quantite: { type: 'integer', default: 1, example: 2 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Achat validé et stock décrémenté' },
          400: { description: 'Stock d\'achat insuffisant ou données invalides' },
        },
      },
    },
    '/api/seed/reset': {
      post: {
        tags: ['Seed & Démo'],
        summary: 'Réinitialiser la base de données avec le jeu de données d\'origine',
        responses: {
          200: { description: 'Base réinitialisée' },
        },
      },
    },
    '/api/seed/stats': {
      get: {
        tags: ['Seed & Démo'],
        summary: 'Obtenir les statistiques globales (nombre de livres, catégories, emprunts, etc.)',
        responses: {
          200: { description: 'Statistiques de la bibliothèque' },
        },
      },
    },
  },
};

