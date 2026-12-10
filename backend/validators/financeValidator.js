const { body } = require('express-validator');

const generateRentValidator = [
  body('month').notEmpty().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
  body('year').notEmpty().isInt({ min: 2020, max: 2100 }).withMessage('Year must be valid'),
  body('dueDay').optional().isInt({ min: 1, max: 28 }),
  body('prorate').optional().isBoolean(),
];

const createSingleRentValidator = [
  body('allocationId').notEmpty().isMongoId().withMessage('Valid allocationId is required'),
  body('month').notEmpty().isInt({ min: 1, max: 12 }),
  body('year').notEmpty().isInt({ min: 2020, max: 2100 }),
  body('amountDue').optional().isFloat({ min: 0 }),
  body('dueDate').notEmpty().isISO8601().withMessage('Valid due date is required'),
  body('notes').optional().trim().isLength({ max: 300 }),
];

const updateRentValidator = [
  body('amountDue').optional().isFloat({ min: 0 }),
  body('dueDate').optional().isISO8601(),
  body('notes').optional().trim().isLength({ max: 300 }),
];

const createPaymentValidator = [
  body('rentRecordId').notEmpty().isMongoId().withMessage('Valid rentRecordId is required'),
  body('amount').notEmpty().isFloat({ min: 1 }).withMessage('Payment amount must be at least 1'),
  body('paymentMethod')
    .notEmpty()
    .isIn(['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'])
    .withMessage('Invalid payment method'),
  body('transactionReference').optional().trim().isLength({ max: 100 }),
  body('paymentDate').optional().isISO8601(),
  body('notes').optional().trim().isLength({ max: 300 }),
];

const expenseValidator = [
  body('category')
    .notEmpty()
    .isIn(['ELECTRICITY', 'WATER', 'INTERNET', 'FOOD', 'CLEANING', 'REPAIRS', 'OTHER']),
  body('description').trim().notEmpty().isLength({ max: 400 }),
  body('amount').notEmpty().isFloat({ min: 0 }),
  body('expenseDate').optional().isISO8601(),
  body('paymentMethod').optional().isIn(['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER']),
];

const maintenanceValidator = [
  body('roomId').optional({ nullable: true, checkFalsy: true }).isMongoId(),
  body('title').trim().notEmpty().isLength({ max: 120 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('category')
    .optional()
    .isIn(['PLUMBING', 'ELECTRICAL', 'AC_REPAIR', 'CARPENTRY', 'CLEANING', 'INTERNET', 'OTHER']),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  body('status').optional().isIn(['OPEN', 'IN_PROGRESS', 'COMPLETED']),
  body('expenseAmount').optional().isFloat({ min: 0 }),
];

module.exports = {
  generateRentValidator,
  createSingleRentValidator,
  updateRentValidator,
  createPaymentValidator,
  expenseValidator,
  maintenanceValidator,
};
