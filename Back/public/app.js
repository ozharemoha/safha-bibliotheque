// Définition exhaustive des endpoints pour l'explorateur
const ENDPOINTS = [
  // --- LIVRES ---
  {
    group: 'livres',
    method: 'GET',
    path: '/api/livres',
    summary: 'Lister tous les livres avec recherche, filtres et pagination',
    description: 'Renvoie la liste des livres. Sans pagination, renvoie directement un tableau []. Avec ?page=1&limit=10, renvoie { total, page, limit, totalPages, data: [] }.',
    params: [
      { name: 'q', type: 'string', desc: 'Recherche textuelle sur titre ou résumé (ex: react, code)' },
      { name: 'categorieId', type: 'number', desc: 'Filtrer par ID de catégorie' },
      { name: 'auteurId', type: 'number', desc: 'Filtrer par ID d\'auteur' },
      { name: 'tag', type: 'string', desc: 'Filtrer par nom ou ID de tag (ex: React, Best-Seller)' },
      { name: 'disponibleAchat', type: 'boolean', desc: 'true pour afficher uniquement les livres en stock à l\'achat' },
      { name: 'disponibleEmprunt', type: 'boolean', desc: 'true pour afficher uniquement les livres empruntables' },
      { name: 'sortBy', type: 'string', desc: 'prix, titre, anneePublication, createdAt (défaut: createdAt)' },
      { name: 'order', type: 'string', desc: 'asc ou desc (défaut: desc)' },
      { name: 'page', type: 'number', desc: 'Numéro de page pour activer la pagination' },
      { name: 'limit', type: 'number', desc: 'Nombre d\'éléments par page (défaut: 10)' },
    ],
    sampleBody: null,
  },
  {
    group: 'livres',
    method: 'GET',
    path: '/api/livres/:id',
    summary: 'Détail complet d\'un livre par son ID',
    description: 'Renvoie les informations du livre avec sa catégorie, son auteur, ses tags et ses emprunts en cours.',
    params: [{ name: 'id', type: 'number', desc: 'Identifiant unique du livre (ex: 1)' }],
    defaultUrl: '/api/livres/1',
    sampleBody: null,
  },
  {
    group: 'livres',
    method: 'POST',
    path: '/api/livres',
    summary: 'Créer un nouveau livre dans le catalogue',
    description: 'Ajoute un nouveau livre. Requiert titre, resume, isbn, prix, categorieId et auteurId.',
    params: [],
    sampleBody: {
      titre: 'React 19 & Next.js par la pratique',
      resume: 'Construire des applications web complètes avec les Server Components et React Compiler.',
      isbn: '978-2000000099',
      prix: 39.50,
      stockAchat: 10,
      stockEmprunt: 4,
      imageCouverture: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      anneePublication: 2025,
      categorieId: 1,
      auteurId: 1,
      tagIds: [1, 4],
    },
  },
  {
    group: 'livres',
    method: 'PUT',
    path: '/api/livres/:id',
    summary: 'Mettre à jour les informations d\'un livre',
    description: 'Modifie un ou plusieurs champs d\'un livre existant.',
    params: [{ name: 'id', type: 'number', desc: 'ID du livre à modifier' }],
    defaultUrl: '/api/livres/1',
    sampleBody: {
      prix: 29.99,
      stockAchat: 20,
    },
  },
  {
    group: 'livres',
    method: 'DELETE',
    path: '/api/livres/:id',
    summary: 'Supprimer un livre du catalogue',
    description: 'Supprime définitivement le livre de la base SQLite.',
    params: [{ name: 'id', type: 'number', desc: 'ID du livre à supprimer' }],
    defaultUrl: '/api/livres/6',
    sampleBody: null,
  },

  // --- CATÉGORIES ---
  {
    group: 'categories',
    method: 'GET',
    path: '/api/categories',
    summary: 'Lister toutes les catégories de livres',
    description: 'Renvoie toutes les catégories avec le compteur du nombre de livres associés.',
    params: [],
    sampleBody: null,
  },
  {
    group: 'categories',
    method: 'GET',
    path: '/api/categories/:id',
    summary: 'Détail d\'une catégorie avec ses livres associés',
    description: 'Renvoie la catégorie et la liste des livres qui en font partie.',
    params: [{ name: 'id', type: 'number', desc: 'ID de la catégorie' }],
    defaultUrl: '/api/categories/1',
    sampleBody: null,
  },
  {
    group: 'categories',
    method: 'POST',
    path: '/api/categories',
    summary: 'Créer une nouvelle catégorie',
    description: 'Ajoute une catégorie au catalogue.',
    params: [],
    sampleBody: {
      nom: 'Design & UI/UX',
      description: 'Livres sur l\'ergonomie, les systèmes de design et Figma.',
      slug: 'design-ui-ux',
    },
  },

  // --- TAGS ---
  {
    group: 'tags',
    method: 'GET',
    path: '/api/tags',
    summary: 'Lister tous les tags / badges',
    description: 'Renvoie tous les tags avec leur couleur hexadécimale et le nombre de livres reliés.',
    params: [],
    sampleBody: null,
  },
  {
    group: 'tags',
    method: 'POST',
    path: '/api/tags',
    summary: 'Créer un nouveau tag',
    description: 'Ajoute un nouveau tag avec une couleur personnalisée.',
    params: [],
    sampleBody: {
      nom: 'TypeScript',
      couleur: '#3178C6',
    },
  },

  // --- AUTEURS ---
  {
    group: 'auteurs',
    method: 'GET',
    path: '/api/auteurs',
    summary: 'Lister tous les auteurs de la bibliothèque',
    description: 'Renvoie les auteurs avec leur bio, nationalité, photo et nombre de livres.',
    params: [],
    sampleBody: null,
  },
  {
    group: 'auteurs',
    method: 'GET',
    path: '/api/auteurs/:id',
    summary: 'Détail d\'un auteur et ses ouvrages',
    description: 'Renvoie le profil de l\'auteur et la liste de ses livres publiés.',
    params: [{ name: 'id', type: 'number', desc: 'ID de l\'auteur' }],
    defaultUrl: '/api/auteurs/1',
    sampleBody: null,
  },
  {
    group: 'auteurs',
    method: 'POST',
    path: '/api/auteurs',
    summary: 'Créer un profil auteur',
    description: 'Ajoute un auteur dans la bibliothèque.',
    params: [],
    sampleBody: {
      nom: 'Martin Fowler',
      nationalite: 'Britannique',
      bio: 'Pionnier du refactoring, de l\'intégration continue et des architectures logicielles.',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    },
  },

  // --- EMPRUNTS ---
  {
    group: 'emprunts',
    method: 'GET',
    path: '/api/emprunts',
    summary: 'Lister tous les emprunts enregistrés',
    description: 'Renvoie l\'historique des emprunts avec statut (EN_COURS, RENDU) et infos du livre.',
    params: [
      { name: 'statut', type: 'string', desc: 'Filtrer par statut : EN_COURS ou RENDU' },
      { name: 'emailEmprunteur', type: 'string', desc: 'Filtrer par adresse email de l\'emprunteur' },
      { name: 'livreId', type: 'number', desc: 'Filtrer par ID du livre' },
    ],
    sampleBody: null,
  },
  {
    group: 'emprunts',
    method: 'POST',
    path: '/api/emprunts',
    summary: 'Emprunter un livre (décrémente automatiquement le stock)',
    description: 'Enregistre un emprunt pour un livre donné. Vérifie que stockEmprunt > 0 et le décrémente de 1.',
    params: [],
    sampleBody: {
      livreId: 1,
      nomEmprunteur: 'Léa Dupont',
      emailEmprunteur: 'lea.dupont@etudiant.fr',
      dureeJours: 14,
    },
  },
  {
    group: 'emprunts',
    method: 'PATCH',
    path: '/api/emprunts/:id/retour',
    summary: 'Retourner un livre emprunté (réincrémente le stock)',
    description: 'Clôture l\'emprunt en passant son statut à RENDU et augmente automatiquement le stockEmprunt du livre de 1.',
    params: [{ name: 'id', type: 'number', desc: 'ID de l\'emprunt à retourner' }],
    defaultUrl: '/api/emprunts/1/retour',
    sampleBody: null,
  },

  // --- ACHATS ---
  {
    group: 'achats',
    method: 'GET',
    path: '/api/achats',
    summary: 'Lister toutes les commandes d\'achat',
    description: 'Renvoie la liste des achats réalisés avec montant unitaire, quantite et total.',
    params: [
      { name: 'livreId', type: 'number', desc: 'Filtrer par ID de livre' },
      { name: 'emailClient', type: 'string', desc: 'Filtrer par email client' },
    ],
    sampleBody: null,
  },
  {
    group: 'achats',
    method: 'POST',
    path: '/api/achats',
    summary: 'Acheter un livre (décrémente le stock d\'achat & calcule le total)',
    description: 'Enregistre un achat. Vérifie que stockAchat >= quantite, décrémente le stock et calcule automatiquement le prix total.',
    params: [],
    sampleBody: {
      livreId: 1,
      nomClient: 'Marc Vasseur',
      emailClient: 'marc.vasseur@mail.fr',
      quantite: 1,
    },
  },

  // --- SEED & OUTILS ---
  {
    group: 'seed',
    method: 'POST',
    path: '/api/seed/reset',
    summary: 'Réinitialiser la base de données SQLite',
    description: 'Efface les modifications éventuelles et recharge le jeu de données de test complet d\'origine.',
    params: [],
    sampleBody: null,
  },
  {
    group: 'seed',
    method: 'GET',
    path: '/api/seed/stats',
    summary: 'Statistiques globales de la base de données',
    description: 'Retourne le nombre total de livres, catégories, auteurs, tags, emprunts et achats.',
    params: [],
    sampleBody: null,
  },
];

// Initialisation au chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
  renderEndpoints('all');
  initTabs();
  initFilters();
  initModal();
  initSeedReset();
  fetchStats();
});

// Gestion des onglets de snippets de code React
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      tabContents.forEach((c) => c.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      const targetContent = document.getElementById(targetId);
      if (targetContent) targetContent.classList.add('active');
    });
  });
}

// Gestion des filtres d'endpoints
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      renderEndpoints(filter);
    });
  });
}

// Rendu des cartes d'endpoints
function renderEndpoints(filter) {
  const container = document.getElementById('endpointsList');
  container.innerHTML = '';

  const filtered = filter === 'all' 
    ? ENDPOINTS 
    : ENDPOINTS.filter((ep) => ep.group === filter);

  filtered.forEach((ep, index) => {
    const card = document.createElement('div');
    card.className = 'endpoint-card';

    const methodLower = ep.method.toLowerCase();

    card.innerHTML = `
      <div class="endpoint-header" data-index="${index}">
        <div class="endpoint-left">
          <span class="method-badge method-${methodLower}">${ep.method}</span>
          <span class="endpoint-path">${ep.path}</span>
          <span class="endpoint-summary">${ep.summary}</span>
        </div>
        <div class="endpoint-actions">
          <button class="btn btn-outline btn-sm btn-test" data-index="${index}">
            ⚡ Tester
          </button>
        </div>
      </div>
      <div class="endpoint-details">
        <div class="detail-section">
          <h4>Description</h4>
          <p>${ep.description}</p>
        </div>
        ${
          ep.params && ep.params.length > 0
            ? `
          <div class="detail-section">
            <h4>Paramètres supportés</h4>
            <table class="params-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                ${ep.params
                  .map(
                    (p) => `
                  <tr>
                    <td><span class="param-name">${p.name}</span></td>
                    <td><span class="param-type">${p.type}</span></td>
                    <td>${p.desc}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `
            : ''
        }
        ${
          ep.sampleBody
            ? `
          <div class="detail-section">
            <h4>Exemple de corps de requête (JSON)</h4>
            <pre><code>${JSON.stringify(ep.sampleBody, null, 2)}</code></pre>
          </div>
        `
            : ''
        }
      </div>
    `;

    // Clic pour déplier/replier les détails
    const header = card.querySelector('.endpoint-header');
    header.addEventListener('click', (e) => {
      if (e.target.closest('.btn-test')) return;
      card.classList.toggle('open');
    });

    // Clic pour tester dans la modal
    const testBtn = card.querySelector('.btn-test');
    testBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openTestModal(ep);
    });

    container.appendChild(card);
  });
}

// Modal de test interactive
let currentEndpoint = null;

function initModal() {
  const modal = document.getElementById('testModal');
  const btnClose = document.getElementById('btnCloseModal');
  const btnExecute = document.getElementById('btnExecuteRequest');

  btnClose.addEventListener('click', () => {
    modal.classList.remove('open');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  btnExecute.addEventListener('click', executeLiveRequest);
}

function openTestModal(ep) {
  currentEndpoint = ep;
  const modal = document.getElementById('testModal');
  const modalMethod = document.getElementById('modalMethod');
  const modalUrl = document.getElementById('modalUrl');
  const modalDescription = document.getElementById('modalDescription');
  const inputUrl = document.getElementById('inputEndpointUrl');
  const bodyGroup = document.getElementById('bodyGroup');
  const inputBody = document.getElementById('inputRequestBody');
  const responseSection = document.getElementById('responseSection');

  modalMethod.className = `method-badge method-${ep.method.toLowerCase()}`;
  modalMethod.textContent = ep.method;
  modalUrl.textContent = ep.path;
  modalDescription.textContent = ep.summary;

  inputUrl.value = ep.defaultUrl || ep.path;

  if (['POST', 'PUT', 'PATCH'].includes(ep.method)) {
    bodyGroup.style.display = 'block';
    inputBody.value = ep.sampleBody ? JSON.stringify(ep.sampleBody, null, 2) : '{}';
  } else {
    bodyGroup.style.display = 'none';
  }

  responseSection.style.display = 'none';
  modal.classList.add('open');
}

// Exécution d'une requête live
async function executeLiveRequest() {
  const inputUrl = document.getElementById('inputEndpointUrl').value;
  const inputBody = document.getElementById('inputRequestBody').value;
  const responseSection = document.getElementById('responseSection');
  const resStatus = document.getElementById('resStatus');
  const resTime = document.getElementById('resTime');
  const resBody = document.getElementById('resBody');

  const startTime = performance.now();
  responseSection.style.display = 'block';
  resStatus.textContent = 'En cours...';
  resBody.textContent = 'Chargement de la réponse...';

  try {
    const options = {
      method: currentEndpoint.method,
      headers: {},
    };

    if (['POST', 'PUT', 'PATCH'].includes(currentEndpoint.method) && inputBody.trim()) {
      options.headers['Content-Type'] = 'application/json';
      options.body = inputBody.trim();
    }

    const res = await fetch(inputUrl, options);
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    resStatus.textContent = `${res.status} ${res.statusText}`;
    resStatus.style.color = res.ok ? '#34d399' : '#f87171';
    resTime.textContent = `${duration} ms`;

    const data = await res.json();
    resBody.textContent = JSON.stringify(data, null, 2);

    // Mettre à jour les stats si modification effectuée
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(currentEndpoint.method)) {
      fetchStats();
    }
  } catch (err) {
    resStatus.textContent = 'Erreur Réseau';
    resStatus.style.color = '#f87171';
    resBody.textContent = String(err);
  }
}

// Récupérer et afficher les statistiques globales
async function fetchStats() {
  try {
    const res = await fetch('/api/seed/stats');
    if (!res.ok) return;
    const stats = await res.json();

    document.getElementById('statLivres').textContent = stats.totalLivres;
    document.getElementById('statCategories').textContent = stats.totalCategories;
    document.getElementById('statAuteurs').textContent = stats.totalAuteurs;
    document.getElementById('statTags').textContent = stats.totalTags;
    document.getElementById('statEmprunts').textContent = stats.empruntsEnCours;
    document.getElementById('statAchats').textContent = stats.totalAchats;
  } catch (err) {
    console.warn('Impossible de charger les statistiques:', err);
  }
}

// Réinitialisation de la BDD via le bouton Header
function initSeedReset() {
  const btnReset = document.getElementById('btnResetSeed');
  btnReset.addEventListener('click', async () => {
    if (!confirm('Voulez-vous vraiment réinitialiser toutes les données de test ?\nTous les emprunts et ajouts seront remis à leur état d\'origine.')) {
      return;
    }

    btnReset.disabled = true;
    btnReset.textContent = '⏳ Réinitialisation...';

    try {
      const res = await fetch('/api/seed/reset', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        showToast('✅ ' + data.message);
        fetchStats();
      } else {
        showToast('❌ Erreur : ' + data.error);
      }
    } catch (err) {
      showToast('❌ Erreur de connexion au serveur');
    } finally {
      btnReset.disabled = false;
      btnReset.innerHTML = '<span class="icon">🔄</span> Réinitialiser la BDD';
    }
  });
}

// Affichage d'un toast notification
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.style.display = 'flex';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 3500);
}

