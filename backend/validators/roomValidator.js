const { body } = require('express-validator');

const createRoomValidator = [
  body('roomNumber')
    .trim()
    .notEmpty()
    .withMessage('Room number is required')
    .isLength({ max: 20 }),
  body('floorId')
    .notEmpty()
    .withMessage('Floor ID is required')
    .isMongoId()
    .withMessage('Invalid floor ID'),
  body('sharingType')
    .notEmpty()
    .withMessage('Sharing type is required')
    .isInt({ min: 2, max: 5 })
    .withMessage('Sharing type must be 2, 3, 4, or 5'),
  body('capacity')
    .optional()
    .isInt({ min: 2, max: 5 })
    .withMessage('Capacity must match sharing type (2, 3, 4, or 5)'),
  body('airConditioning')
    .notEmpty()
    .withMessage('Air conditioning type is required')
    .isIn(['AC', 'NON_AC'])
    .withMessage('Air conditioning must be AC or NON_AC'),
  body('rentPerBed')
    .notEmpty()
    .withMessage('Monthly rent per bed is required')
    .isFloat({ min: 0 })
    .withMessage('Rent per bed must be a non-negative number'),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('amenities').optional().isArray().withMessage('Amenities must be an array of strings'),
  body('isActive').optional().isBoolean(),
  body('isUnderMaintenance').optional().isBoolean(),
];

const updateRoomValidator = [
  body('roomNumber').optional().trim().notEmpty().isLength({ max: 20 }),
  body('floorId').optional().isMongoId().withMessage('Invalid floor ID'),
  body('sharingType').optional().isInt({ min: 2, max: 5 }),
  body('capacity').optional().isInt({ min: 2, max: 5 }),
  body('airConditioning').optional().isIn(['AC', 'NON_AC']),
  body('rentPerBed').optional().isFloat({ min: 0 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('amenities').optional().isArray(),
  body('isActive').optional().isBoolean(),
  body('isUnderMaintenance').optional().isBoolean(),
];

module.exports = {
  createRoomValidator,
  updateRoomValidator,
};
