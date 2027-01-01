import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger.js';
import apiRouter from './routes/api.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares fondamentaux
app.use(cors({
  origin: '*', // Permet toutes les requêtes (localhost:5173 pour Vite, etc.)
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Fichiers statiques (Interface d'accueil HTML/CSS/JS)
app.use(express.static('public'));

// Documentation Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Documentation API Bibliothèque',
}));

// Route de ping santé
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Backend Bibliothèque opérationnel',
    timestamp: new Date().toISOString(),
  });
});

// Montage de toutes les routes API
app.use('/api', apiRouter);

// Gestion des routes API non trouvées (404)
app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint introuvable',
    method: req.method,
    url: req.originalUrl,
    aide: 'Consultez la documentation sur http://localhost:' + PORT + ' ou /api-docs',
  });
});

// Middleware global de gestion des erreurs
app.use((err, req, res, next) => {
  console.error('Erreur non interceptée :', err);
  res.status(err.status || 500).json({
    error: err.message || 'Erreur interne du serveur',
  });
});

// Démarrage du serveur uniquement si ce fichier est le point d'entrée direct
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`> Serveur API Bibliothèque démarré avec succès !`);
    console.log(`> URL Principale (Doc Interactive) : http://localhost:${PORT}`);
    console.log(`======================================================\n`);
  });
}

export default app;
