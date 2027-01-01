import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function runSeed() {
  console.log('🌱 Réinitialisation et initialisation des données...');

  // Nettoyage des tables dans le bon ordre
  await prisma.achat.deleteMany({});
  await prisma.emprunt.deleteMany({});
  await prisma.livre.deleteMany({});
  await prisma.tag.deleteMany({});
  await prisma.categorie.deleteMany({});
  await prisma.auteur.deleteMany({});

  // 1. Création des Catégories
  const catInformatique = await prisma.categorie.create({
    data: {
      nom: 'Informatique & Web',
      slug: 'informatique-web',
      description: 'Livres d\'apprentissage de la programmation, frameworks web et architecture logicielle.',
    },
  });

  const catSciFi = await prisma.categorie.create({
    data: {
      nom: 'Science-Fiction',
      slug: 'science-fiction',
      description: 'Romans d\'anticipation, voyages spatiaux et intelligences artificielles.',
    },
  });

  const catDevPerso = await prisma.categorie.create({
    data: {
      nom: 'Développement Personnel',
      slug: 'developpement-personnel',
      description: 'Méthodes d\'organisation, productivité et développement des compétences.',
    },
  });

  const catLitterature = await prisma.categorie.create({
    data: {
      nom: 'Littérature & Classiques',
      slug: 'litterature-classiques',
      description: 'Grands classiques de la littérature mondiale et romans incontournables.',
    },
  });

  // 2. Création des Tags
  const tagReact = await prisma.tag.create({
    data: { nom: 'React', couleur: '#0ea5e9' },
  });
  const tagJS = await prisma.tag.create({
    data: { nom: 'JavaScript', couleur: '#eab308' },
  });
  const tagBestseller = await prisma.tag.create({
    data: { nom: 'Best-Seller', couleur: '#ef4444' },
  });
  const tagNouveau = await prisma.tag.create({
    data: { nom: 'Nouveau', couleur: '#10b981' },
  });
  const tagCoupDeCoeur = await prisma.tag.create({
    data: { nom: 'Coup de Cœur', couleur: '#ec4899' },
  });
  const tagIncontournable = await prisma.tag.create({
    data: { nom: 'Incontournable', couleur: '#8b5cf6' },
  });

  // 3. Création des Auteurs
  const auteurRobert = await prisma.auteur.create({
    data: {
      nom: 'Robert C. Martin (Uncle Bob)',
      nationalite: 'Américaine',
      bio: 'Ingénieur logiciel réputé, auteur du manifeste agile et de livres cultes sur la qualité du code.',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    },
  });

  const auteurClear = await prisma.auteur.create({
    data: {
      nom: 'James Clear',
      nationalite: 'Américaine',
      bio: 'Auteur et conférencier spécialiste de la formation des habitudes et de la prise de décision.',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    },
  });

  const auteurDick = await prisma.auteur.create({
    data: {
      nom: 'Philip K. Dick',
      nationalite: 'Américaine',
      bio: 'Monument de la science-fiction moderne ayant inspiré Blade Runner, Total Recall et Minority Report.',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    },
  });

  const auteurExupery = await prisma.auteur.create({
    data: {
      nom: 'Antoine de Saint-Exupéry',
      nationalite: 'Française',
      bio: 'Écrivain, poète et pionnier de l\'aviation, mondialement célèbre pour Le Petit Prince.',
      photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    },
  });

  const auteurRobin = await prisma.auteur.create({
    data: {
      nom: 'Robin Wieruch',
      nationalite: 'Allemande',
      bio: 'Développeur et auteur spécialisé dans l\'écosystème React, Vite, Node.js et TypeScript.',
      photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    },
  });

  // 4. Création des Livres
  const livreReact = await prisma.livre.create({
    data: {
      titre: 'The Road to React avec Vite',
      resume: 'Le guide pragmatique et moderne pour maîtriser React, les Hooks, la gestion d\'état et Vite de zéro à la production.',
      isbn: '978-1720046578',
      prix: 34.99,
      stockAchat: 12,
      stockEmprunt: 5,
      imageCouverture: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
      anneePublication: 2024,
      categorieId: catInformatique.id,
      auteurId: auteurRobin.id,
      tags: {
        connect: [{ id: tagReact.id }, { id: tagJS.id }, { id: tagNouveau.id }, { id: tagCoupDeCoeur.id }],
      },
    },
  });

  const livreCleanCode = await prisma.livre.create({
    data: {
      titre: 'Clean Code : Guide des artisans du logiciel',
      resume: 'Un classique indispensable pour tout développeur désireux d\'écrire un code lisible, testable et maintenable.',
      isbn: '978-0132350884',
      prix: 42.50,
      stockAchat: 8,
      stockEmprunt: 3,
      imageCouverture: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
      anneePublication: 2008,
      categorieId: catInformatique.id,
      auteurId: auteurRobert.id,
      tags: {
        connect: [{ id: tagIncontournable.id }, { id: tagBestseller.id }],
      },
    },
  });

  const livreAtomic = await prisma.livre.create({
    data: {
      titre: 'Atomic Habits (Un rien peut tout changer)',
      resume: 'Une approche révolutionnaire basée sur la biologie et la psychologie pour bâtir de bonnes habitudes durables.',
      isbn: '978-1847941831',
      prix: 21.00,
      stockAchat: 15,
      stockEmprunt: 6,
      imageCouverture: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      anneePublication: 2018,
      categorieId: catDevPerso.id,
      auteurId: auteurClear.id,
      tags: {
        connect: [{ id: tagBestseller.id }, { id: tagIncontournable.id }],
      },
    },
  });

  const livreBladeRunner = await prisma.livre.create({
    data: {
      titre: 'Les androïdes rêvent-ils de moutons électriques ?',
      resume: 'Le chef-d\'œuvre ayant inspiré Blade Runner : dans un monde post-apocalyptique, un chasseur de primes traque des androïdes Nexus.',
      isbn: '978-2290314944',
      prix: 14.50,
      stockAchat: 6,
      stockEmprunt: 2,
      imageCouverture: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
      anneePublication: 1968,
      categorieId: catSciFi.id,
      auteurId: auteurDick.id,
      tags: {
        connect: [{ id: tagIncontournable.id }, { id: tagCoupDeCoeur.id }],
      },
    },
  });

  const livrePetitPrince = await prisma.livre.create({
    data: {
      titre: 'Le Petit Prince',
      resume: 'Un conte poétique et philosophique qui traverse les générations, invitant à regarder avec le cœur.',
      isbn: '978-2070612758',
      prix: 9.90,
      stockAchat: 20,
      stockEmprunt: 8,
      imageCouverture: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
      anneePublication: 1943,
      categorieId: catLitterature.id,
      auteurId: auteurExupery.id,
      tags: {
        connect: [{ id: tagBestseller.id }, { id: tagIncontournable.id }],
      },
    },
  });

  const livreUbik = await prisma.livre.create({
    data: {
      titre: 'Ubik',
      resume: 'Une plongée vertigineuse dans un futur où la réalité temporelle s\'effrite mystérieusement.',
      isbn: '978-2264031853',
      prix: 11.20,
      stockAchat: 4,
      stockEmprunt: 1,
      imageCouverture: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
      anneePublication: 1969,
      categorieId: catSciFi.id,
      auteurId: auteurDick.id,
      tags: {
        connect: [{ id: tagCoupDeCoeur.id }],
      },
    },
  });

  // 5. Quelques Emprunts de démonstration
  const maintenant = new Date();
  const dansDeuxSemaines = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const ilYaUneSemaine = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  await prisma.emprunt.create({
    data: {
      livreId: livreReact.id,
      nomEmprunteur: 'Camille Martin',
      emailEmprunteur: 'camille.martin@etudiant.univ.fr',
      dateEmprunt: ilYaUneSemaine,
      dateRetourPrevue: dansDeuxSemaines,
      statut: 'EN_COURS',
    },
  });

  await prisma.emprunt.create({
    data: {
      livreId: livrePetitPrince.id,
      nomEmprunteur: 'Lucas Bernard',
      emailEmprunteur: 'lucas.bernard@etudiant.univ.fr',
      dateEmprunt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      dateRetourPrevue: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      dateRetourEffective: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      statut: 'RENDU',
    },
  });

  // 6. Quelques Achats de démonstration
  await prisma.achat.create({
    data: {
      livreId: livreAtomic.id,
      nomClient: 'Sarah Dubois',
      emailClient: 'sarah.dubois@gmail.com',
      quantite: 1,
      prixUnitaire: 21.00,
      prixTotal: 21.00,
      dateAchat: ilYaUneSemaine,
    },
  });

  await prisma.achat.create({
    data: {
      livreId: livreCleanCode.id,
      nomClient: 'Thomas Leroy',
      emailClient: 'thomas.leroy@tech.io',
      quantite: 2,
      prixUnitaire: 42.50,
      prixTotal: 85.00,
      dateAchat: maintenant,
    },
  });

  console.log('✅ Base de données initialisée avec succès !');
}

// Exécution directe si appelé en script CLI
if (process.argv[1]?.endsWith('seed.js')) {
  runSeed()
    .catch((e) => {
      console.error('❌ Erreur lors du seed :', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

