const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const { createPaymentValidator } = require('../validators/financeValidator');

const router = express.Router();

router.use(protect);

router.get('/my', paymentController.getMyPayments);
router.get('/', authorize('ADMIN'), paymentController.listPayments);
router.get('/:id', validateObjectIdParam('id'), paymentController.getPaymentById);
router.post(
  '/',
  authorize('ADMIN'),
  createPaymentValidator,
  validateRequest,
  paymentController.createPayment
);

module.exports = router;
