import prisma from '../prisma.js';

export async function getAllCategories(req, res) {
  try {
    const categories = await prisma.categorie.findMany({
      include: {
        _count: {
          select: { livres: true },
        },
      },
      orderBy: { nom: 'asc' },
    });

    const formattees = categories.map((c) => ({
      ...c,
      nombreLivres: c._count.livres,
      _count: undefined,
    }));

    res.json(formattees);
  } catch (error) {
    console.error('Erreur getAllCategories:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des catégories' });
  }
}

export async function getCategorieById(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const categorie = await prisma.categorie.findUnique({
      where: { id },
      include: {
        livres: {
          include: { auteur: true, tags: true },
        },
      },
    });

    if (!categorie) return res.status(404).json({ error: 'Catégorie non trouvée' });
    res.json(categorie);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

export async function createCategorie(req, res) {
  try {
    const { nom, description, slug } = req.body;
    if (!nom) return res.status(400).json({ error: 'Le champ nom est obligatoire' });

    const slugFinal = slug || nom.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

    const categorie = await prisma.categorie.create({
      data: { nom, description, slug: slugFinal },
    });
    res.status(201).json(categorie);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Une catégorie avec ce nom ou ce slug existe déjà' });
    }
    res.status(500).json({ error: 'Erreur lors de la création de la catégorie', details: error.message });
  }
}

export async function updateCategorie(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const { nom, description, slug } = req.body;
    const categorie = await prisma.categorie.update({
      where: { id },
      data: { nom, description, slug },
    });
    res.json(categorie);
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Catégorie non trouvée' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

export async function deleteCategorie(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    await prisma.categorie.delete({ where: { id } });
    res.json({ message: 'Catégorie supprimée avec succès', id });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Catégorie non trouvée' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

