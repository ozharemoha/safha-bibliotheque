import { Router } from 'express';
import {
  getAllEmprunts,
  getEmpruntById,
  createEmprunt,
  retournerEmprunt,
  deleteEmprunt,
} from '../controllers/empruntsController.js';

const router = Router();

router.get('/', getAllEmprunts);
router.get('/:id', getEmpruntById);
router.post('/', createEmprunt);
router.patch('/:id/retour', retournerEmprunt);
router.delete('/:id', deleteEmprunt);

export default router;

