const express = require('express');
const router = express.Router();
const terrainController = require('../controllers/terrainController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const scheduleController = require('../controllers/scheduleController');

router.get('/owner/my', authenticate, authorize('owner'), terrainController.getMyTerrains);
// ⚠️ ORDRE IMPORTANT : Les routes spécifiques doivent être AVANT les routes dynamiques (/:id)
router.get('/admin/all', authenticate, authorize('admin'), terrainController.getAllTerrainsForAdmin);

// Routes publiques
router.get('/', terrainController.getAllTerrains);
router.get('/:id', terrainController.getTerrainById);

// Routes protégées (owner ou admin)
router.post('/', authenticate, authorize('owner', 'admin'), terrainController.createTerrain);
router.put('/:id', authenticate, authorize('owner', 'admin'), terrainController.updateTerrain);
router.delete('/:id', authenticate, authorize('owner', 'admin'), terrainController.deleteTerrain);

// Routes pour les horaires et disponibilités
router.post('/:id/schedules', authenticate, authorize('owner', 'admin'), scheduleController.setSchedule);
router.get('/:id/slots', scheduleController.getAvailableSlots);
router.patch('/:id/status', authenticate, authorize('admin'), terrainController.updateTerrainStatus);

module.exports = router;