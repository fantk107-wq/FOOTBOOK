const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

router.get('/owner', authenticate, authorize('owner'), statsController.getOwnerStats);
router.get('/admin', authenticate, authorize('admin'), statsController.getAdminStats);

module.exports = router;