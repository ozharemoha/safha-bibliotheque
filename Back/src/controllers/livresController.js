import prisma from '../prisma.js';

// Récupérer tous les livres avec recherche, filtres et pagination
export async function getAllLivres(req, res) {
  try {
    const {
      q,
      search,
      categorieId,
      auteurId,
      tag,
      disponibleAchat,
      disponibleEmprunt,
      minPrix,
      maxPrix,
      sortBy = 'createdAt',
      order = 'desc',
      page,
      limit,
    } = req.query;

    const searchTerm = q || search;
    const where = {};

    // Recherche par mot-clé sur titre ou résumé
    if (searchTerm) {
      where.OR = [
        { titre: { contains: String(searchTerm) } },
        { resume: { contains: String(searchTerm) } },
      ];
    }

    // Filtrer par catégorie
    if (categorieId) {
      where.categorieId = parseInt(categorieId, 10);
    }

    // Filtrer par auteur
    if (auteurId) {
      where.auteurId = parseInt(auteurId, 10);
    }

    // Filtrer par tag (nom ou id)
    if (tag) {
      const tagId = parseInt(tag, 10);
      if (!isNaN(tagId)) {
        where.tags = { some: { id: tagId } };
      } else {
        where.tags = { some: { nom: { equals: String(tag) } } };
      }
    }

    // Filtrer par disponibilité
    if (disponibleAchat === 'true') {
      where.stockAchat = { gt: 0 };
    }
    if (disponibleEmprunt === 'true') {
      where.stockEmprunt = { gt: 0 };
    }

    // Filtrer par tranche de prix
    if (minPrix || maxPrix) {
      where.prix = {};
      if (minPrix) where.prix.gte = parseFloat(minPrix);
      if (maxPrix) where.prix.lte = parseFloat(maxPrix);
    }

    // Tri valide
    const validSortFields = ['prix', 'titre', 'anneePublication', 'createdAt', 'stockAchat', 'stockEmprunt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order.toLowerCase() === 'asc' ? 'asc' : 'desc';

    const includeOptions = {
      categorie: true,
      auteur: true,
      tags: true,
    };

    // Gestion de la pagination si demandée
    if (page || limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
      const skip = (pageNum - 1) * limitNum;

      const [total, livres] = await Promise.all([
        prisma.livre.count({ where }),
        prisma.livre.findMany({
          where,
          include: includeOptions,
          orderBy: { [sortField]: sortOrder },
          skip,
          take: limitNum,
        }),
      ]);

      return res.json({
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        data: livres,
      });
    }

    // Sans pagination : retourne directement la liste complète des livres
    const livres = await prisma.livre.findMany({
      where,
      include: includeOptions,
      orderBy: { [sortField]: sortOrder },
    });

    res.setHeader('X-Total-Count', livres.length);
    return res.json(livres);
  } catch (error) {
    console.error('Erreur getAllLivres:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des livres', details: error.message });
  }
}

// Récupérer un livre par son ID
export async function getLivreById(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const livre = await prisma.livre.findUnique({
      where: { id },
      include: {
        categorie: true,
        auteur: true,
        tags: true,
        emprunts: {
          where: { statut: 'EN_COURS' },
          select: { id: true, dateEmprunt: true, dateRetourPrevue: true },
        },
      },
    });

    if (!livre) {
      return res.status(404).json({ error: `Livre avec l'ID ${id} non trouvé` });
    }

    return res.json(livre);
  } catch (error) {
    console.error('Erreur getLivreById:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du livre', details: error.message });
  }
}

// Créer un nouveau livre
export async function createLivre(req, res) {
  try {
    const {
      titre,
      resume,
      isbn,
      prix,
      stockAchat = 0,
      stockEmprunt = 0,
      imageCouverture,
      anneePublication,
      categorieId,
      auteurId,
      tagIds = [],
    } = req.body;

    // Validation des champs obligatoires
    if (!titre || !resume || !isbn || prix === undefined || !categorieId || !auteurId) {
      return res.status(400).json({
        error: 'Champs obligatoires manquants',
        requis: ['titre', 'resume', 'isbn', 'prix', 'categorieId', 'auteurId'],
      });
    }

    // Vérifier l'unicité de l'ISBN
    const existant = await prisma.livre.findUnique({ where: { isbn } });
    if (existant) {
      return res.status(409).json({ error: `Un livre avec l'ISBN ${isbn} existe déjà` });
    }

    // Image par défaut si non fournie
    const defaultCover = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80';

    const livre = await prisma.livre.create({
      data: {
        titre,
        resume,
        isbn,
        prix: parseFloat(prix),
        stockAchat: parseInt(stockAchat, 10) || 0,
        stockEmprunt: parseInt(stockEmprunt, 10) || 0,
        imageCouverture: imageCouverture || defaultCover,
        anneePublication: parseInt(anneePublication, 10) || new Date().getFullYear(),
        categorieId: parseInt(categorieId, 10),
        auteurId: parseInt(auteurId, 10),
        tags: Array.isArray(tagIds) && tagIds.length > 0
          ? { connect: tagIds.map((id) => ({ id: parseInt(id, 10) })) }
          : undefined,
      },
      include: {
        categorie: true,
        auteur: true,
        tags: true,
      },
    });

    return res.status(201).json(livre);
  } catch (error) {
    console.error('Erreur createLivre:', error);
    res.status(500).json({ error: 'Erreur lors de la création du livre', details: error.message });
  }
}

// Mettre à jour un livre
export async function updateLivre(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const {
      titre,
      resume,
      isbn,
      prix,
      stockAchat,
      stockEmprunt,
      imageCouverture,
      anneePublication,
      categorieId,
      auteurId,
      tagIds,
    } = req.body;

    const data = {};
    if (titre !== undefined) data.titre = titre;
    if (resume !== undefined) data.resume = resume;
    if (isbn !== undefined) data.isbn = isbn;
    if (prix !== undefined) data.prix = parseFloat(prix);
    if (stockAchat !== undefined) data.stockAchat = parseInt(stockAchat, 10);
    if (stockEmprunt !== undefined) data.stockEmprunt = parseInt(stockEmprunt, 10);
    if (imageCouverture !== undefined) data.imageCouverture = imageCouverture;
    if (anneePublication !== undefined) data.anneePublication = parseInt(anneePublication, 10);
    if (categorieId !== undefined) data.categorieId = parseInt(categorieId, 10);
    if (auteurId !== undefined) data.auteurId = parseInt(auteurId, 10);

    if (Array.isArray(tagIds)) {
      data.tags = {
        set: tagIds.map((tid) => ({ id: parseInt(tid, 10) })),
      };
    }

    const livre = await prisma.livre.update({
      where: { id },
      data,
      include: {
        categorie: true,
        auteur: true,
        tags: true,
      },
    });

    return res.json(livre);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Livre non trouvé' });
    }
    console.error('Erreur updateLivre:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du livre', details: error.message });
  }
}

// Supprimer un livre
export async function deleteLivre(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    await prisma.livre.delete({ where: { id } });
    return res.json({ message: 'Livre supprimé avec succès', id });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Livre non trouvé' });
    }
    console.error('Erreur deleteLivre:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du livre', details: error.message });
  }
}

