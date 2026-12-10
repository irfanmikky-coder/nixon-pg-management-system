const express = require('express');
const allocationController = require('../controllers/allocationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const { createAllocationValidator } = require('../validators/bookingValidator');

const router = express.Router();

router.use(protect);

router.get('/my', allocationController.getMyAllocations);
router.get('/', authorize('ADMIN'), allocationController.listAllocations);
router.get('/:id', validateObjectIdParam('id'), allocationController.getAllocationById);
router.post(
  '/',
  authorize('ADMIN'),
  createAllocationValidator,
  validateRequest,
  allocationController.createAllocation
);
router.patch(
  '/:id/vacate',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  allocationController.vacate
);

module.exports = router;
