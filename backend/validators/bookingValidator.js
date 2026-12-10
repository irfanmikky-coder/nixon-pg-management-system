const { body } = require('express-validator');

const createBookingValidator = [
  body('roomId').notEmpty().withMessage('Room ID is required').isMongoId().withMessage('Invalid room ID'),
  body('preferredBedId').optional({ nullable: true, checkFalsy: true }).isMongoId().withMessage('Invalid bed ID'),
  body('requestedMoveInDate')
    .notEmpty()
    .withMessage('Move-in date is required')
    .isISO8601()
    .withMessage('Invalid move-in date format'),
  body('message').optional().trim().isLength({ max: 500 }),
];

const approveBookingValidator = [
  body('bedId').optional({ nullable: true, checkFalsy: true }).isMongoId().withMessage('Invalid bed ID'),
  body('monthlyRent').optional().isFloat({ min: 0 }),
  body('securityDeposit').optional().isFloat({ min: 0 }),
  body('startDate').optional().isISO8601(),
];

const rejectBookingValidator = [
  body('rejectionReason')
    .trim()
    .notEmpty()
    .withMessage('Please provide a reason for rejecting this booking request')
    .isLength({ max: 300 }),
];

const createAllocationValidator = [
  body('studentId').notEmpty().withMessage('Student ID is required').isMongoId(),
  body('roomId').notEmpty().withMessage('Room ID is required').isMongoId(),
  body('bedId').notEmpty().withMessage('Bed ID is required').isMongoId(),
  body('startDate').optional().isISO8601(),
  body('monthlyRent').optional().isFloat({ min: 0 }),
  body('securityDeposit').optional().isFloat({ min: 0 }),
];

module.exports = {
  createBookingValidator,
  approveBookingValidator,
  rejectBookingValidator,
  createAllocationValidator,
};
