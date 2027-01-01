<div align="center">

<img src="bibliotheque-frontend/src/assets/Latin%20Logo%20SAFHA.png" alt="SAFHA Logo" width="280" />

### Système de Gestion de Bibliothèque Fullstack · Bilingue Français / العربية

**Application web complète** combinant une API REST **Node.js / Express / Prisma / SQLite** et une interface d'administration moderne **React 19 / Vite / React Router**, avec **authentification**, **support bilingue FR/AR (RTL)**, **intégration Open Library**, **tests automatisés (Vitest & Node Test)** et une **identité visuelle éditoriale** soignée.

![React](https://img.shields.io/badge/React-19-1e3a2f?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-1e3a2f?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-1e3a2f?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-SQLite-1e3a2f?style=for-the-badge&logo=prisma&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-Tested-2c5e43?style=for-the-badge&logo=vitest&logoColor=white)

</div>

---

## Sommaire

- [Aperçu du Projet](#-aperçu-du-projet)
- [Accès Démo (Authentification)](#-accès-démo-authentification)
- [Fonctionnalités Réalisées (Parties 1, 2 & 3)](#-fonctionnalités-réalisées-parties-1-2--3)
- [Design, Typographie & Bilinguisme](#-design-typographie--bilinguisme)
- [Stack Technique](#-stack-technique)
- [Architecture du Dépôt](#-architecture-du-dépôt)
- [Installation & Démarrage Rapide](#-installation--démarrage-rapide)
- [Endpoints API REST](#-endpoints-api-rest)
- [Tests Automatisés](#-tests-automatisés)
- [Auteur](#-auteur)

---

## 📖 Aperçu du Projet

**SAFHA (صفحة)** est un projet académique Fullstack de gestion de bibliothèque universitaire ou municipale. Il couvre l'ensemble du cycle de vie d'une bibliothèque :

- **Référentiels** : catégories, tags thématiques colorés et auteurs (avec recherche et import depuis **Open Library**).
- **Catalogue de livres** : recherche textuelle, filtres multi-critères combinés, tri, pagination côté serveur et modales de détails/édition.
- **Flux métiers transactionnels** : emprunts avec calcul d'échéance et détection automatique des retards, retours avec réincrémentation atomique des stocks, achats avec calcul dynamique du total et chiffre d'affaires cumulé.
- **Supervision** : tableau de bord KPI en temps réel et outil de réinitialisation de la base de données de démonstration.
- **Sécurité & Profil** : accès protégé par authentification (`login` / `signup`) avec gestion de session et page profil.

---

## 🔐 Accès Démo (Authentification)

Toutes les routes de l'application sont protégées : l'utilisateur est redirigé vers la page de connexion `/login` tant qu'il n'est pas authentifié.

| Champ | Valeur par défaut |
| :--- | :--- |
| **Identifiant (Login)** | `admin` |
| **Mot de passe** | `admin` |

> Le compte administrateur par défaut est créé automatiquement dans la base SQLite lors de la première connexion si nécessaire. Il est également possible de créer un nouveau compte depuis `/signup`.

---

## ✨ Fonctionnalités Réalisées (Parties 1, 2 & 3)

### Partie 1 — Architecture, Layout & Référentiels
- **Navigation complète** via **React Router v7** (`BrowserRouter`, `Routes`, `NavLink`, `Outlet`) et page `404` personnalisée.
- **Header sticky** avec logo dynamique (`SAFHA` / `صفحة`), navigation principale, bouton de langue `FR / العربية`, indicateur de santé du serveur backend (`GET /health`), lien Swagger et accès Profil/Connexion.
- **Sidebar collapsible & sticky** (vert forêt `#1e3a2f`) : reste fixée au défilement et se réduit en mode icônes compactes (`268px` ↔ `76px`), avec état sauvegardé dans `localStorage`.
- **Gestion des Catégories** : CRUD complet, génération automatique du slug URL et compteur de livres associés.
- **Gestion des Tags Thématiques** : badges colorés avec color picker natif, suggestions rapides, prévisualisation en direct et calcul automatique du contraste de texte (luminance YIQ).
- **Gestion des Auteurs** :
  - Grille responsive avec portraits (image de secours), nationalité et biographie dépliable.
  - Onglet **Recherche & Import** connecté à **Open Library API** (`GET /api/auteurs/external/search`) pour rechercher un auteur et l'enregistrer en un clic dans SQLite.
  - Formulaire d'ajout manuel pré-remplissable depuis les résultats de recherche.

### Partie 2 — Livres & Catalogue (`/livres`)
- **Recherche & Filtres combinés (`BookFilters`)** : mot-clé temps réel (`?q=`), catégorie (`?categorieId=`), tags cliquables (`?tag=`), disponibilités (`?disponibleAchat=true`, `?disponibleEmprunt=true`), tri (`createdAt`, `prix`, `titre`) et bouton *Effacer les filtres*.
- **Cartes & Grille (`BookGrid` & `BookCard`)** : couvertures avec fallback, badges de catégorie/prix/tags et indicateurs distincts de stock (`Stock Achat` / `Stock Emprunt`).
- **Pagination serveur (`BookPagination`)** : boutons `Précédent` / `Suivant`, numéros de pages, choix de la limite (`6`, `12`, `24`) et compteur total.
- **Modale de détails (`BookDetailModal`)** : appel `GET /api/livres/:id`, fiche complète, profil résumé de l'auteur (avec lien de filtrage vers ses autres livres), stocks précis et emprunts en cours.
- **Formulaire modal Ajout / Édition (`BookFormModal`)** : sélecteurs relationnels (catégorie, auteur, tags multiples) et gestion explicite du conflit d'ISBN (`HTTP 409`).

### Partie 3 — Emprunts, Retours, Achats & Dashboard
- **Emprunts & Retours (`/emprunts`)** :
  - Filtrage par onglets (`Tous`, `En cours`, `Rendus`).
  - Badges dynamiques côté client : **Rendu**, **En cours** et **En retard** (si la date prévue est dépassée).
  - Création transactionnelle (`POST /api/emprunts`) décrémentant `stockEmprunt`, et validation de retour (`PATCH /api/emprunts/:id/retour`) réincrémentant immédiatement le stock.
- **Ventes & Achats (`/achats`)** :
  - Modale d'achat avec **calcul en direct** du total à payer (`prix × quantité`).
  - Historique des commandes (`#ACH-00X`) et calcul du **chiffre d'affaires cumulé** en pied de tableau.
- **Tableau de Bord (`/dashboard` & `/`)** :
  - 6 cartes KPI alimentées par `GET /api/seed/stats` (avec mise en évidence des emprunts en cours).
  - Raccourcis rapides (*Nouvel Emprunt*, *Nouvelle Commande*, *Ajouter un Livre*).
  - Bouton de réinitialisation de la base de données (`POST /api/seed/reset`) avec confirmation.
- **Système de Notifications (`Toast`)** : notifications éphémères non intrusives pour chaque action métier (succès / erreur).

---

## 🎨 Design, Typographie & Bilinguisme

- **Palette éditoriale littéraire** : parchemin (`#F7F5F0`), vert forêt profond (`#1E3A2F`), vert sauge (`#E6ECE5`) et accents terracotta (`#C97B53`).
- **Polices locales embarquées** (`@font-face`) :
  - **Gyst Variable** pour la version française (`LTR`).
  - **Graphik Arabic** (9 graisses, `100` à `900`) pour la version arabe (`RTL`).
- **Support bilingue FR / العربية** :
  - Bouton de bascule instantané dans le Header et sur l'écran de connexion.
  - Changement automatique de la langue (`lang`), de la direction (`dir="ltr"` / `dir="rtl"`), du titre de l'onglet et du logo (`Latin Logo SAFHA.png` ↔ `Arabic Logo SAFHA.png`).
- **Page de connexion** : vidéo de fond légère (`auth-bg.mp4`, ~1,1 Mo) avec filtre doux et carte centrée en verre dépoli.
- **Favicon personnalisé** : icône vectorielle SVG reprenant les livres inclinés de l'identité SAFHA.

---

## 🛠️ Stack Technique

| Couche | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router v7, Lucide React, CSS3 (Variables, Grid, Flex, RTL) |
| **Backend** | Node.js (ESM), Express 4, CORS, Swagger UI Express |
| **Base de données** | SQLite avec Prisma ORM 5 |
| **Authentification** | Hachage `scrypt` + sel aléatoire (`crypto`), tokens signés HMAC-SHA256 |
| **API Externe** | Open Library Authors Search API |
| **Qualité & Tests** | Vitest, React Testing Library, jsdom, Oxlint, Node.js Test Runner |

---

## 📂 Architecture du Dépôt

```text
TP bibliotheque/
├── package.json                       # Orchestration globale (concurrently)
├── README.md                          # Documentation du projet
├── Back/                              # API REST Node.js / Express / Prisma
│   ├── prisma/
│   │   ├── schema.prisma              # Modèles : User, Categorie, Auteur, Tag, Livre, Emprunt, Achat
│   │   ├── seed.js                    # Données de démonstration
│   │   └── dev.db                     # Base SQLite locale
│   ├── tests/
│   │   └── api.test.js                # 8 tests d'intégration API (node:test)
│   └── src/
│       ├── controllers/               # auth, auteurs, categories, tags, livres, emprunts, achats, seed
│       ├── routes/                    # Routes Express (/api/*)
│       ├── docs/swagger.js            # Spécification OpenAPI / Swagger
│       ├── prisma.js                  # Instance PrismaClient
│       └── server.js                  # Serveur HTTP (port 5000)
└── bibliotheque-frontend/             # Application React 19 + Vite
    ├── public/favicon.svg             # Favicon SVG SAFHA
    ├── vite.config.js                 # Configuration Vite + Vitest
    └── src/
        ├── assets/                    # Logos SAFHA/صفحة, polices Gyst & Graphik Arabic, vidéo login
        ├── api/apiConfig.js           # URLs centralisées de l'API
        ├── context/AuthContext.jsx    # Gestion de session utilisateur
        ├── i18n/                      # Contexte et traductions FR / AR
        ├── utils/colors.js            # Calcul de contraste YIQ pour les tags
        └── components/
            ├── auth/                  # AuthPage (Login/SignUp), ProfilePage
            ├── layout/                # Header, Sidebar (sticky/collapsible), Footer, Layout
            ├── dashboard/             # Dashboard KPI & StatKpiCard
            ├── livres/                # BookCatalog, BookFilters, BookGrid, BookCard, BookPagination, Modales
            ├── emprunts/              # EmpruntsManager, EmpruntTable, EmpruntStatusBadge, EmpruntFormModal
            ├── achats/                # AchatsManager, AchatTable, AchatFormModal
            ├── categories/            # CategoryList, CategoryCard, CategoryForm
            ├── tags/                  # TagList, TagForm
            ├── auteurs/               # AuteurList, AuteurCard, AuteurForm, OpenLibraryImport
            ├── ui/Toast.jsx           # Notifications éphémères
            └── common/                # ContactView, AboutView, NotFound404
```

---

## 🚀 Installation & Démarrage Rapide

### Prérequis
- **Node.js** 18+ installé

### 1. Cloner le dépôt
```bash
git clone https://github.com/ozharemoha/safha-bibliotheque.git
cd safha-bibliotheque
```

### 2. Installer toutes les dépendances (Racine + Backend + Frontend)
```bash
npm install
```
*(Le script `postinstall` installe automatiquement les dépendances de `Back/` et `bibliotheque-frontend/`.)*

### 3. Générer le client Prisma et initialiser la base (optionnel si `dev.db` présent)
```bash
npm --prefix Back run prisma:generate
npm --prefix Back run prisma:push
npm run seed
```

### 4. Lancer simultanément le Backend et le Frontend
```bash
npm run dev
```

### 🌐 Liens utiles
| Service | URL | Description |
| :--- | :--- | :--- |
| **Application Frontend** | http://localhost:5173 | Interface SAFHA / صفحة |
| **API Backend** | http://localhost:5000/api | Racine de l'API REST |
| **Documentation Swagger** | http://localhost:5000/api-docs | Interface interactive OpenAPI |
| **Santé du Serveur** | http://localhost:5000/health | Statut opérationnel du backend |

---

## 🔌 Endpoints API REST

| Domaine | Méthode | Endpoint | Rôle |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Créer un compte utilisateur |
| **Auth** | `POST` | `/api/auth/login` | Connexion (`admin` / `admin` auto-initialisé) |
| **Auth** | `GET` / `PUT` | `/api/auth/me`, `/api/auth/profile` | Lire / mettre à jour le profil |
| **Livres** | `GET` / `POST` | `/api/livres` | Liste filtrée/paginée et création |
| **Livres** | `GET` / `PUT` / `DELETE` | `/api/livres/:id` | Détails, mise à jour et suppression |
| **Catégories** | `GET` / `POST` / `DELETE` | `/api/categories`, `/:id` | Gestion des catégories |
| **Tags** | `GET` / `POST` / `DELETE` | `/api/tags`, `/:id` | Gestion des tags colorés |
| **Auteurs** | `GET` / `POST` / `PUT` / `DELETE` | `/api/auteurs`, `/:id` | Gestion locale des auteurs |
| **Auteurs (Externe)** | `GET` | `/api/auteurs/external/search?q=` | Recherche via Open Library |
| **Emprunts** | `GET` / `POST` | `/api/emprunts` | Liste filtrable et création (décrémente stock) |
| **Emprunts** | `PATCH` | `/api/emprunts/:id/retour` | Valider un retour (réincrémente stock) |
| **Achats** | `GET` / `POST` | `/api/achats` | Historique et commande (calcul total & stock) |
| **Stats / Seed** | `GET` / `POST` | `/api/seed/stats`, `/api/seed/reset` | Statistiques KPI et réinitialisation |

---

## ✅ Tests Automatisés

### Tests Frontend (Vitest + React Testing Library)
```bash
npm --prefix bibliotheque-frontend run test:run
```
Couvre notamment :
- Recherche et enregistrement d'un auteur (`OpenLibraryImport`).
- Calculs de statuts dynamiques (`EmpruntStatusBadge` : Rendu / En cours / En retard).
- Calcul automatique du total en direct (`AchatFormModal`).
- Catalogue paginé (`BookCatalog`) et KPI (`Dashboard`).
- Bascule bilingue **FR ↔ AR**, mode **RTL** et changement dynamique du logo (`Header`).

### Tests Backend (Node.js Test Runner)
```bash
npm --prefix Back test
```
8 tests d'intégration vérifiant `/health`, les filtres et la pagination des livres, la création de livres, le cycle emprunt/retour sur les stocks, les achats et `/api/seed/reset`.

### Vérification lint & build production
```bash
npm --prefix bibliotheque-frontend run lint
npm --prefix bibliotheque-frontend run build
```

---

## 👤 Auteur

<div align="center">

**Mohamed Ozhare** — Web Designer & Développeur Frontend  
[![GitHub](https://img.shields.io/badge/GitHub-ozharemoha-1e3a2f?style=flat-square&logo=github&logoColor=white)](https://github.com/ozharemoha)

*Projet réalisé dans le cadre du TP Système de Gestion de Bibliothèque — 2027*

</div>
