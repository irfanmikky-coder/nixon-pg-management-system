const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/public', dashboardController.getPublicOverview);
router.get('/admin', protect, authorize('ADMIN'), dashboardController.getAdminDashboard);
router.get('/customer', protect, authorize('CUSTOMER'), dashboardController.getCustomerDashboard);

module.exports = router;
