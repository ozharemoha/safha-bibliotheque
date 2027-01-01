import prisma from '../prisma.js';

// Récupérer la liste des achats
export async function getAllAchats(req, res) {
  try {
    const { livreId, emailClient } = req.query;
    const where = {};

    if (livreId) where.livreId = parseInt(livreId, 10);
    if (emailClient) where.emailClient = String(emailClient);

    const achats = await prisma.achat.findMany({
      where,
      include: {
        livre: {
          select: {
            id: true,
            titre: true,
            isbn: true,
            prix: true,
            imageCouverture: true,
          },
        },
      },
      orderBy: { dateAchat: 'desc' },
    });

    res.json(achats);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des achats', details: error.message });
  }
}

// Récupérer un achat par son ID
export async function getAchatById(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    const achat = await prisma.achat.findUnique({
      where: { id },
      include: { livre: true },
    });

    if (!achat) return res.status(404).json({ error: 'Achat non trouvé' });
    res.json(achat);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

// Créer un achat (décrémente automatiquement le stock et calcule le total)
export async function createAchat(req, res) {
  try {
    const { livreId, nomClient, emailClient, quantite = 1 } = req.body;

    if (!livreId || !nomClient || !emailClient) {
      return res.status(400).json({
        error: 'Champs obligatoires manquants',
        requis: ['livreId', 'nomClient', 'emailClient'],
      });
    }

    const livreIdNum = parseInt(livreId, 10);
    const qteNum = Math.max(1, parseInt(quantite, 10) || 1);

    const livre = await prisma.livre.findUnique({ where: { id: livreIdNum } });
    if (!livre) {
      return res.status(404).json({ error: `Livre avec l'ID ${livreIdNum} non trouvé` });
    }

    if (livre.stockAchat < qteNum) {
      return res.status(400).json({
        error: 'Stock insuffisant pour cet achat',
        stockDisponible: livre.stockAchat,
        quantiteDemandee: qteNum,
      });
    }

    const prixUnitaire = livre.prix;
    const prixTotal = Math.round(prixUnitaire * qteNum * 100) / 100;

    // Transaction atomique : décrémenter le stock d'achat et créer la commande
    const [achat] = await prisma.$transaction([
      prisma.achat.create({
        data: {
          livreId: livreIdNum,
          nomClient,
          emailClient,
          quantite: qteNum,
          prixUnitaire,
          prixTotal,
        },
        include: {
          livre: true,
        },
      }),
      prisma.livre.update({
        where: { id: livreIdNum },
        data: { stockAchat: { decrement: qteNum } },
      }),
    ]);

    res.status(201).json(achat);
  } catch (error) {
    console.error('Erreur createAchat:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'achat', details: error.message });
  }
}

// Supprimer un enregistrement d'achat
export async function deleteAchat(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Identifiant invalide' });

    await prisma.achat.delete({ where: { id } });
    res.json({ message: 'Enregistrement d\'achat supprimé avec succès', id });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Achat non trouvé' });
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
}

