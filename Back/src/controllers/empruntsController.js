import prisma from '../prisma.js';

// Récupérer la liste des emprunts
export async function getAllEmprunts(req, res) {
  try {
    const { statut, emailEmprunteur, livreId } = req.query;
    const where = {};

    if (statut) where.statut = String(statut).toUpperCase();
    if (emailEmprunteur) where.emailEmprunteur = String(emailEmprunteur);
    if (livreId) where.livreId = parseInt(livreId, 10);

    const emprunts = await prisma.emprunt.findMany({
      where,
      include: {
        livre: {
          select: {
            id: true,
            titre: true,
            isbn: true,
            imageCouverture: true,
            stockEmprunt: true,
          },
        },
      },
      orderBy: { dateEmprunt: 'desc' },
    });

    res.json(emprunts);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des emprunts', details: error.message });
  }
}

// Récupérer un emprunt par son ID
export async function getEmpruntById(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const emprunt = await prisma.emprunt.findUnique({
      where: { id },
      include: {
        livre: true,
      },
    });

    if (!emprunt) return res.status(404).json({ error: 'Emprunt non trouvé' });
    res.json(emprunt);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

// Créer un emprunt (décrémente automatiquement le stock)
export async function createEmprunt(req, res) {
  try {
    const { livreId, nomEmprunteur, emailEmprunteur, dureeJours = 14 } = req.body;

    if (!livreId || !nomEmprunteur || !emailEmprunteur) {
      return res.status(400).json({
        error: 'Champs obligatoires manquants',
        requis: ['livreId', 'nomEmprunteur', 'emailEmprunteur'],
      });
    }

    const livreIdNum = parseInt(livreId, 10);
    const livre = await prisma.livre.findUnique({ where: { id: livreIdNum } });

    if (!livre) {
      return res.status(404).json({ error: `Livre avec l'ID ${livreIdNum} non trouvé` });
    }

    if (livre.stockEmprunt <= 0) {
      return res.status(400).json({
        error: 'Livre non disponible pour l\'emprunt',
        stockEmpruntActuel: livre.stockEmprunt,
      });
    }

    const dateEmprunt = new Date();
    const dateRetourPrevue = new Date(Date.now() + (parseInt(dureeJours, 10) || 14) * 24 * 60 * 60 * 1000);

    // Transaction atomique : décrémenter le stock et créer l'emprunt
    const [emprunt] = await prisma.$transaction([
      prisma.emprunt.create({
        data: {
          livreId: livreIdNum,
          nomEmprunteur,
          emailEmprunteur,
          dateEmprunt,
          dateRetourPrevue,
          statut: 'EN_COURS',
        },
        include: {
          livre: true,
        },
      }),
      prisma.livre.update({
        where: { id: livreIdNum },
        data: { stockEmprunt: { decrement: 1 } },
      }),
    ]);

    res.status(201).json(emprunt);
  } catch (error) {
    console.error('Erreur createEmprunt:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'emprunt', details: error.message });
  }
}

// Retourner un livre emprunté (réincrémente automatiquement le stock)
export async function retournerEmprunt(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const emprunt = await prisma.emprunt.findUnique({
      where: { id },
      include: { livre: true },
    });

    if (!emprunt) {
      return res.status(404).json({ error: 'Emprunt non trouvé' });
    }

    if (emprunt.statut === 'RENDU') {
      return res.status(400).json({ error: 'Cet emprunt a déjà été retourné' });
    }

    // Transaction atomique : mettre à jour le statut et incrémenter le stock
    const [empruntMaj] = await prisma.$transaction([
      prisma.emprunt.update({
        where: { id },
        data: {
          statut: 'RENDU',
          dateRetourEffective: new Date(),
        },
        include: { livre: true },
      }),
      prisma.livre.update({
        where: { id: emprunt.livreId },
        data: { stockEmprunt: { increment: 1 } },
      }),
    ]);

    res.json({
      message: 'Livre retourné avec succès',
      emprunt: empruntMaj,
    });
  } catch (error) {
    console.error('Erreur retournerEmprunt:', error);
    res.status(500).json({ error: 'Erreur lors du retour de l\'emprunt', details: error.message });
  }
}

// Supprimer un enregistrement d'emprunt
export async function deleteEmprunt(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    await prisma.emprunt.delete({ where: { id } });
    res.json({ message: 'Enregistrement d\'emprunt supprimé avec succès', id });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Emprunt non trouvé' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

