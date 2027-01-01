import { Router } from 'express';
import {
  getAllAuteurs,
  getAuteurById,
  createAuteur,
  updateAuteur,
  deleteAuteur,
  searchExternalAuteurs,
  getPopularExternalAuteurs,
} from '../controllers/auteursController.js';

const router = Router();

// Endpoints d'intégration de bibliothèque d'auteurs externe (Open Library API)
router.get('/external/search', searchExternalAuteurs);
router.get('/external/popular', getPopularExternalAuteurs);

// Endpoints CRUD principaux du TP
router.get('/', getAllAuteurs);
router.get('/:id', getAuteurById);
router.post('/', createAuteur);
router.put('/:id', updateAuteur);
router.delete('/:id', deleteAuteur);

export default router;
