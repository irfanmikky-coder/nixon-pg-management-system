const { body } = require('express-validator');

const updateMeValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('phone').optional().trim().matches(/^[0-9+\-\s]{8,20}$/).withMessage('Invalid phone number'),
  body('address').optional().trim().isLength({ max: 300 }),
  body('emergencyContact').optional().isObject(),
];

const createStudentValidator = [
  body('fullName').trim().notEmpty().withMessage('Full name is required').isLength({ min: 2, max: 100 }),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().normalizeEmail(),
  body('phone').trim().notEmpty().withMessage('Phone is required').matches(/^[0-9+\-\s]{8,20}$/),
  body('address').optional().trim().isLength({ max: 300 }),
  body('userId').optional({ nullable: true }).isMongoId(),
  body('joiningDate').optional().isISO8601(),
  body('emergencyContact').optional().isObject(),
];

const updateStudentValidator = [
  body('fullName').optional().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('phone').optional().trim().matches(/^[0-9+\-\s]{8,20}$/),
  body('address').optional().trim().isLength({ max: 300 }),
  body('isActive').optional().isBoolean(),
  body('emergencyContact').optional().isObject(),
];

module.exports = {
  updateMeValidator,
  createStudentValidator,
  updateStudentValidator,
};
