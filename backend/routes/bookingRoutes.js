const express = require('express');
const bookingController = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest, validateObjectIdParam } = require('../middleware/validateMiddleware');
const {
  createBookingValidator,
  approveBookingValidator,
  rejectBookingValidator,
} = require('../validators/bookingValidator');

const router = express.Router();

router.use(protect);

router.post('/', createBookingValidator, validateRequest, bookingController.createBookingRequest);
router.get('/my', bookingController.getMyBookings);
router.get('/', authorize('ADMIN'), bookingController.listAllBookings);
router.get('/:id', validateObjectIdParam('id'), bookingController.getBookingById);

router.patch(
  '/:id/approve',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  approveBookingValidator,
  validateRequest,
  bookingController.approveBooking
);
router.patch(
  '/:id/reject',
  authorize('ADMIN'),
  validateObjectIdParam('id'),
  rejectBookingValidator,
  validateRequest,
  bookingController.rejectBooking
);
router.patch('/:id/cancel', validateObjectIdParam('id'), bookingController.cancelBooking);

module.exports = router;
