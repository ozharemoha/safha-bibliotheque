import { Router } from 'express';
import livresRoutes from './livresRoutes.js';
import categoriesRoutes from './categoriesRoutes.js';
import tagsRoutes from './tagsRoutes.js';
import auteursRoutes from './auteursRoutes.js';
import empruntsRoutes from './empruntsRoutes.js';
import achatsRoutes from './achatsRoutes.js';
import seedRoutes from './seedRoutes.js';
import authRoutes from './authRoutes.js';

const apiRouter = Router();

apiRouter.use('/livres', livresRoutes);
apiRouter.use('/categories', categoriesRoutes);
apiRouter.use('/tags', tagsRoutes);
apiRouter.use('/auteurs', auteursRoutes);
apiRouter.use('/emprunts', empruntsRoutes);
apiRouter.use('/achats', achatsRoutes);
apiRouter.use('/seed', seedRoutes);
apiRouter.use('/auth', authRoutes);

export default apiRouter;

