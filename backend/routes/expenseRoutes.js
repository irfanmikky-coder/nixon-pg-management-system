const express = require('express');
const expenseController = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const { expenseValidator } = require('../validators/financeValidator');
const { receiptUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

router.get('/', expenseController.listExpenses);
router.post(
  '/',
  receiptUpload.single('receipt'),
  expenseValidator,
  validateRequest,
  expenseController.createExpense
);
router.put(
  '/:id',
  validateObjectIdParam('id'),
  expenseValidator,
  validateRequest,
  expenseController.updateExpense
);
router.delete('/:id', validateObjectIdParam('id'), expenseController.deleteExpense);

module.exports = router;
