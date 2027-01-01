# 📚 API Backend Bibliothèque (Pédagogique - React & Vite)

Application backend REST conçue spécialement pour l'apprentissage du développement frontend avec **React** et **Vite**.

Cette API simule le système de gestion complet d'une bibliothèque offrant :
- La consultation du catalogue de livres avec recherche, filtres et pagination
- La gestion des catégories, tags thématiques et profils d'auteurs
- L'emprunt de livres avec suivi des retours et décrémentation automatique du stock
- L'achat de livres avec calcul dynamique du prix total et gestion des stocks
- Une interface d'accueil interactive moderne pour tester les endpoints en direct
- Une documentation **Swagger UI** (OpenAPI) intégrée
- **Aucune authentification requise** (CORS activé pour tous les ports Vite comme `5173`)

---

## 🚀 Installation & Démarrage Rapide

### 1. Prérequis
- [Node.js](https://nodejs.org/) version 18+ (testé et certifié sur Node v20/v22/v26)
- npm (fourni avec Node.js)

### 2. Installation des dépendances
```bash
npm install
```

### 3. Initialisation de la base SQLite et des données (Seed)
```bash
npm run seed
```

### 4. Démarrer le serveur en mode développement
```bash
npm run dev
```
> Le serveur démarre sur **`http://localhost:5000`** avec rechargement automatique en cas de modification de code.

---

## 🌐 Liens Utiles

| Destination | URL | Description |
|---|---|---|
| **Page d'Accueil Interactive** | [http://localhost:5000](http://localhost:5000) | Guide étudiant, testeur interactif d'endpoints & bouton de réinitialisation |
| **Documentation Swagger UI** | [http://localhost:5000/api-docs](http://localhost:5000/api-docs) | Spécification standard OpenAPI 3.0 avec test interactif |
| **Point d'entrée API** | [http://localhost:5000/api/livres](http://localhost:5000/api/livres) | Route principale des livres |
| **Santé du serveur** | [http://localhost:5000/health](http://localhost:5000/health) | Vérification de statut |

---

## 🛠️ Scripts NPM Disponibles

| Commande | Rôle |
|---|---|
| `npm run dev` | Lance le serveur en mode dev avec `node --watch` (rechargement à chaud) |
| `npm start` | Lance le serveur en mode production classique |
| `npm run seed` | Réinitialise la base SQLite avec le jeu de données d'origine (idéal si les étudiants modifient ou suppriment trop de données) |
| `npm test` | Exécute la suite de tests automatisés natifs Node.js (`tests/api.test.js`) |
| `npm run prisma:migrate` | Crée une nouvelle migration de schéma si vous modifiez `prisma/schema.prisma` |

---

## 📋 Référence Complète des Endpoints REST

### 1. Livres (`/api/livres`)
- `GET /api/livres` : Liste complète des livres (inclut auteur, catégorie et tags).
  - **Recherche textuelle** : `?q=react` ou `?search=clean` (cherche dans le titre et le résumé)
  - **Filtre par catégorie** : `?categorieId=1`
  - **Filtre par auteur** : `?auteurId=2`
  - **Filtre par tag** : `?tag=Best-Seller` ou `?tag=1`
  - **Disponibilité achat** : `?disponibleAchat=true`
  - **Disponibilité emprunt** : `?disponibleEmprunt=true`
  - **Tranche de prix** : `?minPrix=10&maxPrix=30`
  - **Tri** : `?sortBy=prix&order=asc` (champs : `prix`, `titre`, `anneePublication`, `createdAt`)
  - **Pagination** : `?page=1&limit=5` (retourne `{ total, page, limit, totalPages, data: [] }`)
- `GET /api/livres/:id` : Détails d'un livre spécifique
- `POST /api/livres` : Création d'un livre
- `PUT /api/livres/:id` : Mise à jour d'un livre
- `DELETE /api/livres/:id` : Suppression d'un livre

### 2. Catégories (`/api/categories`)
- `GET /api/categories` : Liste des catégories avec le compteur `nombreLivres`
- `GET /api/categories/:id` : Détail d'une catégorie et ses livres associés
- `POST /api/categories` : Créer une catégorie
- `PUT /api/categories/:id` : Mettre à jour une catégorie
- `DELETE /api/categories/:id` : Supprimer une catégorie

### 3. Tags (`/api/tags`)
- `GET /api/tags` : Liste des tags avec couleur hexadécimale (ex: `#61DAFB`) et compteur de livres
- `GET /api/tags/:id` : Détail d'un tag avec ses livres
- `POST /api/tags` : Créer un tag
- `PUT /api/tags/:id` : Modifier un tag
- `DELETE /api/tags/:id` : Supprimer un tag

### 4. Auteurs (`/api/auteurs`)
- `GET /api/auteurs` : Liste des auteurs avec photo, bio, nationalité et compteur de livres
- `GET /api/auteurs/:id` : Détail d'un auteur et ses livres
- `POST /api/auteurs` : Créer un auteur
- `PUT /api/auteurs/:id` : Mettre à jour un auteur
- `DELETE /api/auteurs/:id` : Supprimer un auteur

### 5. Emprunts (`/api/emprunts`)
- `GET /api/emprunts` : Liste des emprunts (`?statut=EN_COURS` ou `?statut=RENDU`)
- `POST /api/emprunts` : Enregistrer un nouvel emprunt
  - **Corps attendu** : `{ "livreId": 1, "nomEmprunteur": "Lucas", "emailEmprunteur": "lucas@univ.fr", "dureeJours": 14 }`
  - **Effet** : Vérifie la disponibilité et **décrémente automatiquement** `stockEmprunt` de 1.
- `PATCH /api/emprunts/:id/retour` : Retourner un livre
  - **Effet** : Passe le statut à `RENDU`, enregistre la date de retour et **réincrémente** `stockEmprunt` de 1.

### 6. Achats (`/api/achats`)
- `GET /api/achats` : Historique des achats réalisés
- `POST /api/achats` : Commander un livre
  - **Corps attendu** : `{ "livreId": 1, "nomClient": "Sophie", "emailClient": "sophie@gmail.com", "quantite": 2 }`
  - **Effet** : Vérifie le stock, calcule automatiquement le total (`prix * quantite`) et **décrémente** `stockAchat`.

### 7. Outils & Réinitialisation (`/api/seed`)
- `POST /api/seed/reset` : Réinitialise instantanément la base SQLite avec les données de test initiales.
- `GET /api/seed/stats` : Retourne les compteurs de livres, catégories, auteurs, tags, emprunts et achats.

---

## 💻 Exemples d'intégration dans React (Vite)

### Récupération des livres avec état et recherche
```jsx
import { useState, useEffect } from 'react';

export function CatalogueLivres() {
  const [livres, setLivres] = useState([]);
  const [recherche, setRecherche] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = recherche 
      ? `http://localhost:5000/api/livres?q=${encodeURIComponent(recherche)}`
      : 'http://localhost:5000/api/livres';

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setLivres(data);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, [recherche]);

  if (loading) return <p>Chargement des livres en cours...</p>;

  return (
    <div>
      <input 
        type="search" 
        placeholder="Rechercher par titre ou résumé..."
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
        {livres.map((livre) => (
          <div key={livre.id} style={{ border: '1px solid #ddd', padding: '12px', borderRadius: '8px' }}>
            <img src={livre.imageCouverture} alt={livre.titre} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
            <h3>{livre.titre}</h3>
            <p><strong>Auteur :</strong> {livre.auteur?.nom}</p>
            <p><strong>Catégorie :</strong> {livre.categorie?.nom}</p>
            <p><strong>Prix :</strong> {livre.prix} €</p>
            <p>Stock Achat : {livre.stockAchat} | Stock Emprunt : {livre.stockEmprunt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 🗄️ Structure du Projet

```text
bibliotheque/
├── package.json               # Configuration des dépendances et scripts npm
├── README.md                  # Guide d'utilisation et documentation de l'API
├── prisma/
│   ├── schema.prisma          # Modèle de base de données SQLite (Prisma)
│   ├── dev.db                 # Fichier de base de données SQLite locale
│   └── seed.js                # Script d'alimentation des données de démo
├── public/                    # Page d'accueil interactive & documentation
│   ├── index.html             # Interface web complète
│   ├── style.css              # Styles soignés et modernes
│   └── app.js                 # Logique du testeur interactif et des filtres
├── src/
│   ├── server.js              # Point d'entrée de l'application Express
│   ├── prisma.js              # Instance partagée du client Prisma
│   ├── docs/
│   │   └── swagger.js         # Spécification OpenAPI 3.0 pour Swagger UI
│   ├── controllers/
│   │   ├── livresController.js
│   │   ├── categoriesController.js
│   │   ├── tagsController.js
│   │   ├── auteursController.js
│   │   ├── empruntsController.js
│   │   ├── achatsController.js
│   │   └── seedController.js
│   └── routes/
│       ├── livresRoutes.js
│       ├── categoriesRoutes.js
│       ├── tagsRoutes.js
│       ├── auteursRoutes.js
│       ├── empruntsRoutes.js
│       ├── achatsRoutes.js
│       ├── seedRoutes.js
│       └── api.js
└── tests/
    └── api.test.js            # Suite de tests automatisés (node:test)
```

