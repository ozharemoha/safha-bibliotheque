import prisma from '../prisma.js';
import { runSeed } from '../../prisma/seed.js';

// Réinitialiser complètement la base de données avec le jeu de données initial
export async function resetDatabase(req, res) {
  try {
    await runSeed();
    res.json({
      success: true,
      message: 'La base de données a été réinitialisée avec succès avec les données de démonstration !',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Erreur resetDatabase:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la réinitialisation de la base de données',
      details: error.message,
    });
  }
}

// Obtenir des statistiques globales de la bibliothèque
export async function getStats(req, res) {
  try {
    const [totalLivres, totalCategories, totalAuteurs, totalTags, totalEmprunts, totalAchats] = await Promise.all([
      prisma.livre.count(),
      prisma.categorie.count(),
      prisma.auteur.count(),
      prisma.tag.count(),
      prisma.emprunt.count(),
      prisma.achat.count(),
    ]);

    const empruntsEnCours = await prisma.emprunt.count({ where: { statut: 'EN_COURS' } });

    res.json({
      totalLivres,
      totalCategories,
      totalAuteurs,
      totalTags,
      totalEmprunts,
      empruntsEnCours,
      totalAchats,
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors du calcul des statistiques', details: error.message });
  }
}

