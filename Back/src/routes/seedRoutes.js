import { Router } from 'express';
import { resetDatabase, getStats } from '../controllers/seedController.js';

const router = Router();

router.post('/reset', resetDatabase);
router.get('/stats', getStats);

export default router;

