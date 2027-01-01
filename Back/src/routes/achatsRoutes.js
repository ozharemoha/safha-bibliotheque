import { Router } from 'express';
import {
  getAllAchats,
  getAchatById,
  createAchat,
  deleteAchat,
} from '../controllers/achatsController.js';

const router = Router();

router.get('/', getAllAchats);
router.get('/:id', getAchatById);
router.post('/', createAchat);
router.delete('/:id', deleteAchat);

export default router;

