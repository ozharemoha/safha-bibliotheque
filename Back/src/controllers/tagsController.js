import prisma from '../prisma.js';

export async function getAllTags(req, res) {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        _count: {
          select: { livres: true },
        },
      },
      orderBy: { nom: 'asc' },
    });

    const formattees = tags.map((t) => ({
      ...t,
      nombreLivres: t._count.livres,
      _count: undefined,
    }));

    res.json(formattees);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des tags' });
  }
}

export async function getTagById(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const tag = await prisma.tag.findUnique({
      where: { id },
      include: {
        livres: {
          include: { categorie: true, auteur: true },
        },
      },
    });

    if (!tag) return res.status(404).json({ error: 'Tag non trouvé' });
    res.json(tag);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

export async function createTag(req, res) {
  try {
    const { nom, couleur = '#3B82F6' } = req.body;
    if (!nom) return res.status(400).json({ error: 'Le champ nom est obligatoire' });

    const tag = await prisma.tag.create({
      data: { nom, couleur },
    });
    res.status(201).json(tag);
  } catch (error) {
    if (error.code === 'P2002') return res.status(409).json({ error: 'Ce tag existe déjà' });
    res.status(500).json({ error: 'Erreur lors de la création du tag', details: error.message });
  }
}

export async function updateTag(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const { nom, couleur } = req.body;
    const tag = await prisma.tag.update({
      where: { id },
      data: { nom, couleur },
    });
    res.json(tag);
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Tag non trouvé' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

export async function deleteTag(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    await prisma.tag.delete({ where: { id } });
    res.json({ message: 'Tag supprimé avec succès', id });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Tag non trouvé' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

