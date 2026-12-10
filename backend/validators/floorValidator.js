const { body } = require('express-validator');

const createFloorValidator = [
  body('floorNumber')
    .notEmpty()
    .withMessage('Floor number is required')
    .isInt({ min: 1, max: 20 })
    .withMessage('Floor number must be an integer between 1 and 20'),
  body('floorName')
    .trim()
    .notEmpty()
    .withMessage('Floor name is required')
    .isLength({ max: 80 })
    .withMessage('Floor name cannot exceed 80 characters'),
  body('description').optional().trim().isLength({ max: 500 }),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const updateFloorValidator = [
  body('floorNumber')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Floor number must be between 1 and 20'),
  body('floorName').optional().trim().notEmpty().isLength({ max: 80 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('isActive').optional().isBoolean(),
];

module.exports = {
  createFloorValidator,
  updateFloorValidator,
};
