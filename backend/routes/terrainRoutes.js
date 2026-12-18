const express = require('express');
const router = express.Router();
const terrainController = require('../controllers/terrainController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const scheduleController = require('../controllers/scheduleController');

// --- CONFIGURATION DE MULTER (pour les images) ---
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Le dossier où seront stockées les images
  },
  filename: (req, file, cb) => {
    // On génère un nom unique pour éviter d'écraser une image existante
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });
// ------------------------------------------------

router.get('/owner/my', authenticate, authorize('owner'), terrainController.getMyTerrains);
// ⚠️ ORDRE IMPORTANT : Les routes spécifiques doivent être AVANT les routes dynamiques (/:id)
router.get('/admin/all', authenticate, authorize('admin'), terrainController.getAllTerrainsForAdmin);

// Routes publiques
router.get('/', terrainController.getAllTerrains);
router.get('/:id', terrainController.getTerrainById);

// Routes protégées (owner ou admin)
// 👇 C'est ici qu'on ajoute upload.single('image') pour dire à Express d'accepter un fichier
router.post('/', authenticate, authorize('owner', 'admin'), upload.single('image'), terrainController.createTerrain);
router.put('/:id', authenticate, authorize('owner', 'admin'), upload.single('image'), terrainController.updateTerrain);
router.delete('/:id', authenticate, authorize('owner', 'admin'), terrainController.deleteTerrain);

// Routes pour les horaires et disponibilités
router.post('/:id/schedules', authenticate, authorize('owner', 'admin'), scheduleController.setSchedule);
router.get('/:id/slots', scheduleController.getAvailableSlots);
router.patch('/:id/status', authenticate, authorize('admin'), terrainController.updateTerrainStatus);

module.exports = router;