import { test, before, after } from 'node:test';
import assert from 'node:assert';
import app from '../src/server.js';
import prisma from '../src/prisma.js';
import { runSeed } from '../prisma/seed.js';

let server;
let baseUrl;

before(async () => {
  // Réinitialiser les données avant les tests
  await runSeed();

  // Démarrer le serveur sur un port dynamique
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await prisma.$disconnect();
});

test('GET /health retourne 200 et statut OK', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.status, 'OK');
});

test('GET /api/livres renvoie la liste des livres', async () => {
  const res = await fetch(`${baseUrl}/api/livres`);
  assert.strictEqual(res.status, 200);
  const livres = await res.json();
  assert.ok(Array.isArray(livres));
  assert.ok(livres.length >= 5);
  assert.ok(livres[0].titre);
  assert.ok(livres[0].categorie);
  assert.ok(livres[0].auteur);
});

test('GET /api/livres avec recherche ?q=react filtre les résultats', async () => {
  const res = await fetch(`${baseUrl}/api/livres?q=react`);
  assert.strictEqual(res.status, 200);
  const livres = await res.json();
  assert.ok(livres.length > 0);
  assert.ok(livres.some((l) => l.titre.toLowerCase().includes('react')));
});

test('GET /api/livres avec pagination ?page=1&limit=2 renvoie un objet paginé', async () => {
  const res = await fetch(`${baseUrl}/api/livres?page=1&limit=2`);
  assert.strictEqual(res.status, 200);
  const result = await res.json();
  assert.strictEqual(result.page, 1);
  assert.strictEqual(result.limit, 2);
  assert.strictEqual(result.data.length, 2);
  assert.ok(result.total >= 5);
});

test('POST /api/livres crée un nouveau livre avec IDs valides', async () => {
  const cat = await prisma.categorie.findFirst();
  const auteur = await prisma.auteur.findFirst();

  const nouveauLivre = {
    titre: 'Test Livre Unique',
    resume: 'Description du livre de test pour étudiants',
    isbn: '978-9999999999',
    prix: 19.99,
    stockAchat: 5,
    stockEmprunt: 2,
    anneePublication: 2025,
    categorieId: cat.id,
    auteurId: auteur.id,
  };

  const res = await fetch(`${baseUrl}/api/livres`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nouveauLivre),
  });

  assert.strictEqual(res.status, 201);
  const livreCree = await res.json();
  assert.strictEqual(livreCree.titre, nouveauLivre.titre);
  assert.strictEqual(livreCree.isbn, nouveauLivre.isbn);
});

test('POST /api/emprunts décrémente le stock d\'emprunt et PATCH /api/emprunts/:id/retour le réincrémente', async () => {
  // Récupérer un livre réel
  const premierLivre = await prisma.livre.findFirst({ where: { stockEmprunt: { gt: 0 } } });
  assert.ok(premierLivre, 'Un livre avec stock d\'emprunt doit exister');
  const stockInitial = premierLivre.stockEmprunt;

  // 1. Emprunter
  const empruntRes = await fetch(`${baseUrl}/api/emprunts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      livreId: premierLivre.id,
      nomEmprunteur: 'Testeur Auto',
      emailEmprunteur: 'test@univ.fr',
      dureeJours: 7,
    }),
  });
  assert.strictEqual(empruntRes.status, 201);
  const emprunt = await empruntRes.json();
  assert.strictEqual(emprunt.statut, 'EN_COURS');

  // Vérifier la décrémentation du stock
  const livreApresEmprunt = await prisma.livre.findUnique({ where: { id: premierLivre.id } });
  assert.strictEqual(livreApresEmprunt.stockEmprunt, stockInitial - 1);

  // 2. Retourner le livre
  const retourRes = await fetch(`${baseUrl}/api/emprunts/${emprunt.id}/retour`, {
    method: 'PATCH',
  });
  assert.strictEqual(retourRes.status, 200);
  const retourData = await retourRes.json();
  assert.strictEqual(retourData.emprunt.statut, 'RENDU');

  // Vérifier la réincrémentation du stock
  const livreApresRetour = await prisma.livre.findUnique({ where: { id: premierLivre.id } });
  assert.strictEqual(livreApresRetour.stockEmprunt, stockInitial);
});

test('POST /api/achats calcule le prix total et décrémente le stock d\'achat', async () => {
  const premierLivre = await prisma.livre.findFirst({ where: { stockAchat: { gt: 2 } } });
  assert.ok(premierLivre, 'Un livre avec stock d\'achat doit exister');
  const stockInitial = premierLivre.stockAchat;
  const quantite = 2;

  const achatRes = await fetch(`${baseUrl}/api/achats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      livreId: premierLivre.id,
      nomClient: 'Acheteur Test',
      emailClient: 'acheteur@test.com',
      quantite,
    }),
  });

  assert.strictEqual(achatRes.status, 201);
  const achat = await achatRes.json();
  assert.strictEqual(achat.quantite, quantite);
  assert.strictEqual(achat.prixTotal, Math.round(premierLivre.prix * quantite * 100) / 100);

  // Vérifier décrémentation du stock
  const livreApres = await prisma.livre.findUnique({ where: { id: premierLivre.id } });
  assert.strictEqual(livreApres.stockAchat, stockInitial - quantite);
});

test('POST /api/seed/reset réinitialise les données', async () => {
  const res = await fetch(`${baseUrl}/api/seed/reset`, { method: 'POST' });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
});
