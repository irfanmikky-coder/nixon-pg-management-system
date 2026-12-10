const express = require('express');
const rentController = require('../controllers/rentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const {
  generateRentValidator,
  createSingleRentValidator,
  updateRentValidator,
} = require('../validators/financeValidator');

const router = express.Router();

router.use(protect);

router.get('/my', rentController.getMyRentRecords);
router.get('/summary', authorize('ADMIN'), rentController.getRentSummary);
router.get('/', authorize('ADMIN'), rentController.listRentRecords);
router.get('/:id', validateObjectIdParam('id'), rentController.getRentRecordById);

router.post(
  '/generate',
  authorize('ADMIN'),
  generateRentValidator,
  validateRequest,
  rentController.generateMonthlyRent
);
router.post(
  '/',
  authorize('ADMIN'),
  createSingleRentValidator,
  validateRequest,
  rentController.createRentRecord
);
router.put(
  '/:id',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  updateRentValidator,
  validateRequest,
  rentController.updateRentRecord
);

module.exports = router;
