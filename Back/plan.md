# Plan d'Implémentation : Backend API Bibliothèque pour Étudiants React Vite

## Description du Projet
Création d'une application backend Node.js (ES Modules) complète, robuste et pédagogique, exposant une API REST sans authentification pour les étudiants apprenant **React avec Vite**. 

Le projet implémente le système de gestion d'une bibliothèque proposant l'achat et l'emprunt de livres. L'application intègre une base de données locale **SQLite** gérée avec **Prisma ORM**, un jeu de données réaliste (seed), une gestion dynamique des stocks, ainsi qu'une **page d'accueil interactive moderne** sur `/` avec testeur de requêtes et snippets de code React (`fetch`/`axios`), complétée par une interface **Swagger UI** sur `/api-docs`.

---

## User Review Required

> [!IMPORTANT]
> **Points clés d'alignement pédagogique validés avec vous :**
> 1. **Stack technique** : Express.js + SQLite avec Prisma ORM en JavaScript moderne (ES Modules, `node --watch`).
> 2. **Modèle de données complet** : `livres`, `categories`, `tags`, ainsi que `auteurs`, `emprunts` et `achats`.
> 3. **Fonctionnalités React-friendly** :
>    - Recherche textuelle (`?q=...`), filtres par catégorie, tag et disponibilité, tri et pagination (`?page=1&limit=10`).
>    - Gestion des stocks : décrémentation automatique des exemplaires lors d'un emprunt ou achat, et réincrémentation lors d'un retour d'emprunt (`PATCH /api/emprunts/:id/retour`).
> 4. **Page d'accueil & documentation** :
>    - Interface d'accueil interactive élégante avec bouton de réinitialisation des données (Seed Reset), guide de démarrage rapide, liste des routes et exemples de code prêts pour React.
>    - Swagger UI interactif accessible sur `/api-docs`.
> 5. **CORS & Zéro configuration** : CORS ouvert (`*`) pour accepter toutes les requêtes des applications Vite des étudiants (`http://localhost:5173`, etc.).

---

## Open Questions
Aucune question bloquante restante. Toutes les décisions architecturales ont été clarifiées ensemble lors de la phase d'échange.

---

## Architecture & Modèle de Données

```mermaid
erDiagram
    CATEGORIE ||--o{ LIVRE : "contient"
    AUTEUR ||--o{ LIVRE : "a écrit"
    LIVRE ||--o{ LIVRE_TAG : "possède"
    TAG ||--o{ LIVRE_TAG : "associé à"
    LIVRE ||--o{ EMPRUNT : "fait l'objet de"
    LIVRE ||--o{ ACHAT : "acheté dans"

    LIVRE {
        int id PK
        string titre
        string resume
        string isbn
        float prix
        int stockAchat
        int stockEmprunt
        string imageCouverture
        int anneePublication
        int categorieId FK
        int auteurId FK
        datetime createdAt
        datetime updatedAt
    }

    CATEGORIE {
        int id PK
        string nom
        string description
        string slug
    }

    TAG {
        int id PK
        string nom
        string couleur
    }

    AUTEUR {
        int id PK
        string nom
        string bio
        string photoUrl
        string nationalite
    }

    EMPRUNT {
        int id PK
        int livreId FK
        string nomEmprunteur
        string emailEmprunteur
        datetime dateEmprunt
        datetime dateRetourPrevue
        datetime dateRetourEffective
        string statut "EN_COURS | RENDU | EN_RETARD"
    }

    ACHAT {
        int id PK
        int livreId FK
        string nomClient
        string emailClient
        int quantite
        float prixUnitaire
        float prixTotal
        datetime dateAchat
    }
```

---

## Proposed Changes

### 1. Configuration & Dépendances

#### [NEW] `package.json`
- Configuration ES Modules (`"type": "module"`).
- Scripts :
  - `"dev"`: `"node --watch src/server.js"` (rechargement à chaud automatique avec Node 26)
  - `"start"`: `"node src/server.js"`
  - `"prisma:generate"`: `"prisma generate"`
  - `"prisma:migrate"`: `"prisma migrate dev"`
  - `"seed"`: `"node prisma/seed.js"`
  - `"test"`: `"node --test"`
- Dépendances :
  - `express`: Serveur HTTP
  - `cors`: Autoriser les requêtes Vite
  - `@prisma/client`: Client Prisma ORM
  - `swagger-ui-express`: Documentation OpenAPI
- Dépendances de développement :
  - `prisma`: CLI Prisma

#### [NEW] `prisma/schema.prisma`
- Configuration `datasource db { provider = "sqlite", url = "file:./dev.db" }`
- Modèles : `Livre`, `Categorie`, `Tag`, `Auteur`, `Emprunt`, `Achat`.

#### [NEW] `prisma/seed.js`
- Données riches et prêtes à l'emploi :
  - 4 Catégories (Informatique & Web, Science-Fiction, Développement Personnel, Littérature classique).
  - 6 Tags thématiques (Populaire, Débutant, Avancé, Best-seller, Recommandé, Coup de cœur).
  - 5 Auteurs célèbres avec bio et photos.
  - 10+ Livres variés avec descriptions, prix, stocks d'achat et d'emprunt, images de couverture attrayantes.
  - Quelques emprunts (en cours et rendus) et achats initiaux pour tester immédiatement les tableaux de bord dans React.

---

### 2. Contrôleurs et Routes REST

#### [NEW] `src/prisma.js`
- Instance partagée du client Prisma.

#### [NEW] `src/controllers/livresController.js`
- `getAllLivres` : Supporte `q` (recherche textuelle sur titre, résumé), `categorieId`, `tag`, `disponibleAchat`, `disponibleEmprunt`, `sortBy`, `order`, `page`, `limit`.
- `getLivreById` : Détail avec relations (auteur, catégorie, tags, emprunts récents).
- `createLivre` : Création avec association de tags et catégorie/auteur.
- `updateLivre` : Modification complète ou partielle.
- `deleteLivre` : Suppression avec vérification des contraintes.

#### [NEW] `src/controllers/categoriesController.js` & `src/controllers/tagsController.js` & `src/controllers/auteursController.js`
- CRUD complet pour chaque ressource avec relations.

#### [NEW] `src/controllers/empruntsController.js`
- `getAllEmprunts` : Liste avec filtres (`statut`, `emailEmprunteur`, `livreId`).
- `createEmprunt` : Vérifie le stock d'emprunt (`stockEmprunt > 0`), décrémente automatiquement le stock, calcule la date de retour prévue (+14 jours par défaut).
- `retournerEmprunt` : `PATCH /api/emprunts/:id/retour`, met à jour le statut à `RENDU`, enregistre la date effective et réincrémente `stockEmprunt`.

#### [NEW] `src/controllers/achatsController.js`
- `getAllAchats` : Historique des achats avec totaux.
- `createAchat` : Vérifie `stockAchat >= quantite`, décrémente le stock, calcule `prixTotal = livre.prix * quantite`.

#### [NEW] `src/controllers/seedController.js`
- `resetDatabase` : `POST /api/seed/reset` pour permettre aux étudiants de remettre à zéro les données depuis l'interface web en un clic s'ils font des fausses manipulations.

---

### 3. Interface d'Accueil Interactive & Documentation

#### [NEW] `public/index.html` & `public/style.css` & `public/app.js`
- Page d'accueil moderne, dynamique et soignée accessible sur `http://localhost:5000/` :
  - **Hero Header** : Titre, badge d'état du serveur, statut de la base de données.
  - **Quick Start React** : Exemples prêts à copier/coller en React avec `useEffect` et `fetch` ou `axios`.
  - **Endpoints Explorer** :
    - Cartes interactives groupées par ressource (`/api/livres`, `/api/categories`, `/api/auteurs`, `/api/emprunts`, `/api/achats`, `/api/tags`).
    - Badges colorés de méthodes HTTP (`GET` en vert, `POST` en bleu, `PUT` en orange, `DELETE` en rouge, `PATCH` en violet).
    - Paramètres de requêtes documentés avec exemples.
    - Testeur de requête en direct intégré ("Tester l'endpoint").
  - **Bouton d'Action Rapide** : "Réinitialiser la base de données" avec modal de confirmation.
  - **Lien vers Swagger** : Redirection vers `/api-docs`.

#### [NEW] `src/docs/swagger.js`
- Définition OpenAPI 3.0 documentant l'ensemble des routes, schémas JSON et réponses HTTP.

#### [NEW] `src/server.js`
- Point d'entrée de l'application : initialisation d'Express, middlewares (`cors()`, `express.json()`, `express.static('public')`), montage des routes API sous `/api/`, gestion des erreurs 404 et 500, et démarrage sur le port `5000` (ou configurable via `PORT`).

---

## Verification Plan

### Automated Tests
1. **Tests unitaires et d'intégration** :
   - Fichier de test natif Node.js (`tests/api.test.js`) utilisant `node:test` et `node:assert`.
   - Exécution : `npm test`
   - Scénarios testés :
     - `GET /api/livres` (renvoie la liste et gère les filtres `?q=...`)
     - `POST /api/livres` (création d'un livre)
     - `POST /api/emprunts` (vérifie que le `stockEmprunt` diminue bien de 1)
     - `PATCH /api/emprunts/:id/retour` (vérifie que le `stockEmprunt` réaugmente de 1)
     - `POST /api/achats` (vérifie le calcul du prix total et la décrémentation du stock d'achat)
     - `POST /api/seed/reset` (vérifie la réinitialisation des données)

### Manual Verification
1. **Démarrage de l'application** :
   - Lancer `npm run dev` et vérifier que le serveur démarre sans erreur.
2. **Consultation de la page d'accueil** :
   - Ouvrir `http://localhost:5000/` dans un navigateur.
   - Vérifier la clarté de la documentation, les exemples de code React et le testeur interactif.
   - Tester le bouton "Réinitialiser la base de données".
3. **Vérification Swagger** :
   - Ouvrir `http://localhost:5000/api-docs` et tester l'exécution d'un endpoint `GET /api/livres`.
4. **Validation CORS depuis un projet Vite** :
   - Effectuer un appel `fetch('http://localhost:5000/api/livres')` avec en-tête d'origine simulant `http://localhost:5173`.
