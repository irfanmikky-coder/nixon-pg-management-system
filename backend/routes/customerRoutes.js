const express = require('express');
const customerController = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const {
  updateMeValidator,
  createStudentValidator,
  updateStudentValidator,
} = require('../validators/customerValidator');
const { privateDocUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

// Customer self-profile endpoints
router.get('/me', customerController.getMyProfile);
router.put('/me', updateMeValidator, validateRequest, customerController.updateMyProfile);

// Admin-only student/resident management endpoints
router.get('/', authorize('ADMIN'), customerController.listCustomers);
router.get('/:id', authorize('ADMIN'), validateObjectIdParam('id'), customerController.getCustomerById);
router.post(
  '/',
  authorize('ADMIN'),
  createStudentValidator,
  validateRequest,
  customerController.createStudent
);
router.put(
  '/:id',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  updateStudentValidator,
  validateRequest,
  customerController.updateStudent
);
router.delete(
  '/:id',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  customerController.deactivateStudent
);
router.post(
  '/:id/document',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  privateDocUpload.single('document'),
  customerController.uploadIdentityDocument
);
router.get(
  '/:id/document',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  customerController.downloadIdentityDocument
);

module.exports = router;
