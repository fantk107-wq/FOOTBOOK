// 1. Importation des bibliothèques
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// 2. Création de l'application Express
const app = express();

// 3. Middlewares (fonctions qui s'exécutent avant chaque route)
app.use(cors()); // Autorise les requêtes depuis d'autres origines (mobile, navigateur)
app.use(express.json()); // Permet de lire le corps des requêtes au format JSON

const path = require('path');

// Rendre le dossier uploads accessible publiquement
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const statsRoutes = require('./routes/statsRoutes');
app.use('/api/stats', statsRoutes);

// 4. Définition du port d'écoute
const PORT = process.env.PORT || 3000;

// 5. Première route de test
app.get('/', (req, res) => {
  res.json({ message: 'Bienvenue sur l\'API FootBook !' });
});

// --- Importation et branchement des routes ---
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const terrainRoutes = require('./routes/terrainRoutes');
app.use('/api/terrains', terrainRoutes);

const reservationRoutes = require('./routes/reservationRoutes');
app.use('/api/reservations', reservationRoutes);

const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// 6. Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur FootBook démarré sur http://localhost:${PORT}`);
});