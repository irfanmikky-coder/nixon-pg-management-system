const express = require('express');
const floorController = require('../controllers/floorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const { createFloorValidator, updateFloorValidator } = require('../validators/floorValidator');

const router = express.Router();

router.get('/', floorController.listFloors);
router.get('/:id', validateObjectIdParam('id'), floorController.getFloor);
router.post(
  '/',
  protect,
  authorize('ADMIN'),
  createFloorValidator,
  validateRequest,
  floorController.createFloor
);
router.put(
  '/:id',
  protect,
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  updateFloorValidator,
  validateRequest,
  floorController.updateFloor
);
router.delete(
  '/:id',
  protect,
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  floorController.deleteFloor
);

module.exports = router;
