const { body } = require('express-validator');

const createBedValidator = [
  body('roomId').notEmpty().withMessage('Room ID is required').isMongoId().withMessage('Invalid room ID'),
  body('bedNumber').notEmpty().withMessage('Bed number is required').isInt({ min: 1, max: 10 }),
  body('bedLabel').trim().notEmpty().withMessage('Bed label is required').isLength({ max: 30 }),
  body('status').optional().isIn(['AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE']),
];

const updateBedValidator = [
  body('bedLabel').optional().trim().notEmpty().isLength({ max: 30 }),
  body('status')
    .optional()
    .isIn(['AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE'])
    .withMessage('Invalid bed status'),
];

module.exports = {
  createBedValidator,
  updateBedValidator,
};
