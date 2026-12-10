const express = require('express');
const maintenanceController = require('../controllers/maintenanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const { maintenanceValidator } = require('../validators/financeValidator');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

router.get('/', maintenanceController.listMaintenance);
router.post('/', maintenanceValidator, validateRequest, maintenanceController.createMaintenance);
router.put(
  '/:id',
  validateObjectIdParam('id'),
  maintenanceValidator,
  validateRequest,
  maintenanceController.updateMaintenance
);
router.delete('/:id', validateObjectIdParam('id'), maintenanceController.deleteMaintenance);

module.exports = router;
