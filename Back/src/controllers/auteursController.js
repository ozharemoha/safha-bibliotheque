import prisma from '../prisma.js';

export async function getAllAuteurs(req, res) {
  try {
    const auteurs = await prisma.auteur.findMany({
      include: {
        _count: {
          select: { livres: true },
        },
      },
      orderBy: { nom: 'asc' },
    });

    const formattees = auteurs.map((a) => ({
      ...a,
      nombreLivres: a._count.livres,
      _count: undefined,
    }));

    res.json(formattees);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des auteurs' });
  }
}

export async function getAuteurById(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const auteur = await prisma.auteur.findUnique({
      where: { id },
      include: {
        livres: {
          include: { categorie: true, tags: true },
        },
      },
    });

    if (!auteur) return res.status(404).json({ error: 'Auteur non trouvé' });
    res.json(auteur);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

export async function createAuteur(req, res) {
  try {
    const { nom, bio, photoUrl, nationalite } = req.body;
    if (!nom) return res.status(400).json({ error: 'Le champ nom est obligatoire' });

    const defaultPhoto = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';

    const auteur = await prisma.auteur.create({
      data: {
        nom: nom.trim(),
        bio: bio?.trim() || null,
        photoUrl: photoUrl?.trim() || defaultPhoto,
        nationalite: nationalite?.trim() || null,
      },
    });
    res.status(201).json(auteur);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la création de l'auteur", details: error.message });
  }
}

export async function updateAuteur(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const { nom, bio, photoUrl, nationalite } = req.body;
    const auteur = await prisma.auteur.update({
      where: { id },
      data: { nom, bio, photoUrl, nationalite },
    });
    res.json(auteur);
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Auteur non trouvé' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

export async function deleteAuteur(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    await prisma.auteur.delete({ where: { id } });
    res.json({ message: 'Auteur supprimé avec succès', id });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Auteur non trouvé' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

// Recherche d'auteurs via l'API publique de bibliothèque Open Library
export async function searchExternalAuteurs(req, res) {
  const query = req.query.q?.trim();
  if (!query) {
    return res.status(400).json({ error: 'Paramètre de recherche requis (q)' });
  }

  try {
    const url = `https://openlibrary.org/search/authors.json?q=${encodeURIComponent(query)}&limit=12`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'BiblioTech-App/1.0 (https://openlibrary.org)' },
    });
    if (!response.ok) {
      throw new Error(`Open Library API a répondu avec le statut ${response.status}`);
    }
    const data = await response.json();

    const authors = (data.docs || []).map((doc) => {
      let photoUrl = null;
      if (doc.photos && doc.photos.length > 0 && doc.photos[0] > 0) {
        photoUrl = `https://covers.openlibrary.org/a/id/${doc.photos[0]}-M.jpg`;
      } else if (doc.key) {
        photoUrl = `https://covers.openlibrary.org/a/olid/${doc.key}-M.jpg`;
      }

      const topWork = doc.top_work || (doc.alternate_names ? doc.alternate_names[0] : null);
      const subjects = Array.isArray(doc.top_subjects) ? doc.top_subjects.slice(0, 3).join(', ') : null;

      let bioDesc = '';
      if (topWork) bioDesc += `Œuvre majeure : « ${topWork} ». `;
      if (doc.birth_date) bioDesc += `Né(e) le ${doc.birth_date}${doc.death_date ? ` et décédé(e) le ${doc.death_date}` : ''}. `;
      if (subjects) bioDesc += `Thématiques : ${subjects}.`;
      if (!bioDesc) bioDesc = `Auteur répertorié sur Open Library (${doc.work_count || 1} œuvre(s)).`;

      return {
        openLibraryKey: doc.key,
        nom: doc.name,
        birthDate: doc.birth_date || null,
        deathDate: doc.death_date || null,
        topWork: topWork || null,
        workCount: doc.work_count || 0,
        subjects: subjects || null,
        photoUrl: photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        bio: bioDesc.trim(),
        nationalite: 'Internationale',
      };
    });

    res.json(authors);
  } catch (error) {
    console.error('Erreur searchExternalAuteurs:', error);
    res.status(500).json({ error: "Impossible de joindre l'API Open Library", details: error.message });
  }
}

// Suggestions d'auteurs populaires de bibliothèques
export async function getPopularExternalAuteurs(req, res) {
  const popular = [
    {
      openLibraryKey: 'OL107571A',
      nom: 'Victor Hugo',
      nationalite: 'Française',
      topWork: 'Les Misérables',
      workCount: 4623,
      photoUrl: 'https://covers.openlibrary.org/a/olid/OL107571A-M.jpg',
      bio: 'Écrivain, dramaturge et poète français majeur du XIXe siècle, auteur des Misérables et de Notre-Dame de Paris.',
    },
    {
      openLibraryKey: 'OL26783A',
      nom: 'Albert Camus',
      nationalite: 'Française',
      topWork: "L'Étranger",
      workCount: 1240,
      photoUrl: 'https://covers.openlibrary.org/a/olid/OL26783A-M.jpg',
      bio: "Écrivain, philosophe et journaliste français, Prix Nobel de littérature en 1957. Auteur de L'Étranger et La Peste.",
    },
    {
      openLibraryKey: 'OL27695A',
      nom: 'Agatha Christie',
      nationalite: 'Britannique',
      topWork: 'Dix Petits Nègres',
      workCount: 3820,
      photoUrl: 'https://covers.openlibrary.org/a/olid/OL27695A-M.jpg',
      bio: 'Femme de lettres britannique, surnommée "la reine du crime", créatrice des célèbres détectives Hercule Poirot et Miss Marple.',
    },
    {
      openLibraryKey: 'OL118077A',
      nom: 'George Orwell',
      nationalite: 'Britannique',
      topWork: '1984',
      workCount: 960,
      photoUrl: 'https://covers.openlibrary.org/a/olid/OL118077A-M.jpg',
      bio: "Écrivain et journaliste britannique, visionnaire mondialement célèbre pour 1984 et La Ferme des animaux.",
    },
    {
      openLibraryKey: 'OL23919A',
      nom: 'J.K. Rowling',
      nationalite: 'Britannique',
      topWork: "Harry Potter à l'école des sorciers",
      workCount: 340,
      photoUrl: 'https://covers.openlibrary.org/a/olid/OL23919A-M.jpg',
      bio: "Romancière et scénariste britannique, créatrice de la saga littéraire mondialement célèbre Harry Potter.",
    },
    {
      openLibraryKey: 'OL34221A',
      nom: 'Gabriel García Márquez',
      nationalite: 'Colombienne',
      topWork: 'Cent ans de solitude',
      workCount: 1420,
      photoUrl: 'https://covers.openlibrary.org/a/olid/OL34221A-M.jpg',
      bio: 'Écrivain colombien, figure de proue du réalisme magique et Prix Nobel de littérature 1982.',
    },
  ];

  res.json(popular);
}
