const BookingRequest = require('../models/BookingRequest');
const Room = require('../models/Room');
const Bed = require('../models/Bed');
const Student = require('../models/Student');
const Allocation = require('../models/Allocation');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { getRoomAvailability } = require('../services/availabilityService');
const { allocateBed } = require('../services/allocationService');

const createBookingRequest = asyncHandler(async (req, res) => {
  const { roomId, preferredBedId, requestedMoveInDate, message } = req.body;

  const roomWithAvailability = await getRoomAvailability(roomId);
  if (!roomWithAvailability) {
    throw ApiError.notFound('Selected room not found');
  }

  if (!roomWithAvailability.isActive || roomWithAvailability.availabilityStatus === 'INACTIVE') {
    throw ApiError.badRequest('Selected room is currently inactive');
  }

  if (roomWithAvailability.availabilityStatus === 'MAINTENANCE') {
    throw ApiError.badRequest('Selected room is currently under maintenance');
  }

  if (roomWithAvailability.availableBeds <= 0 || roomWithAvailability.availabilityStatus === 'FULL') {
    throw ApiError.badRequest('Selected room has no available beds at the moment');
  }

  if (preferredBedId) {
    const preferredBed = await Bed.findById(preferredBedId);
    if (!preferredBed || String(preferredBed.roomId) !== String(roomWithAvailability._id)) {
      throw ApiError.badRequest('Preferred bed does not belong to the selected room');
    }
    if (preferredBed.status !== 'AVAILABLE') {
      throw ApiError.badRequest(`Preferred bed ${preferredBed.bedLabel} is currently ${preferredBed.status}`);
    }
  }

  // Prevent duplicate pending booking request for same customer & room
  const duplicatePending = await BookingRequest.findOne({
    customerId: req.user._id,
    roomId: roomWithAvailability._id,
    status: 'PENDING',
  });
  if (duplicatePending) {
    throw ApiError.conflict('You already have a pending booking request for this room');
  }

  const booking = await BookingRequest.create({
    customerId: req.user._id,
    roomId: roomWithAvailability._id,
    preferredBedId: preferredBedId || null,
    requestedSharingType: roomWithAvailability.sharingType,
    requestedACType: roomWithAvailability.airConditioning,
    requestedMoveInDate,
    message: message || '',
    status: 'PENDING',
  });

  const populated = await BookingRequest.findById(booking._id)
    .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
    .populate('preferredBedId', 'bedLabel bedNumber');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Booking request submitted successfully',
    data: populated,
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = { customerId: req.user._id };
  if (status) filter.status = String(status).toUpperCase();

  const safeLimit = Math.max(1, Number(limit) || 20);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [bookings, total] = await Promise.all([
    BookingRequest.find(filter)
      .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed floorId')
      .populate('preferredBedId', 'bedLabel bedNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    BookingRequest.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Your booking requests retrieved successfully',
    data: bookings,
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const listAllBookings = asyncHandler(async (req, res) => {
  const { status, roomId, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = String(status).toUpperCase();
  if (roomId) filter.roomId = roomId;

  const safeLimit = Math.max(1, Number(limit) || 20);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [bookings, total] = await Promise.all([
    BookingRequest.find(filter)
      .populate('customerId', 'name email phone isActive')
      .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
      .populate('preferredBedId', 'bedLabel bedNumber status')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    BookingRequest.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'All booking requests retrieved successfully',
    data: bookings,
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const getBookingById = asyncHandler(async (req, res) => {
  const booking = await BookingRequest.findById(req.params.id)
    .populate('customerId', 'name email phone')
    .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
    .populate('preferredBedId', 'bedLabel bedNumber status')
    .lean();

  if (!booking) throw ApiError.notFound('Booking request not found');

  const isOwner = String(booking.customerId?._id || booking.customerId) === String(req.user._id);
  if (req.user.role !== 'ADMIN' && !isOwner) {
    throw ApiError.forbidden('You can only view your own booking requests');
  }

  return sendSuccess(res, {
    message: 'Booking request retrieved successfully',
    data: booking,
  });
});

const approveBooking = asyncHandler(async (req, res) => {
  const booking = await BookingRequest.findById(req.params.id).populate('customerId');
  if (!booking) throw ApiError.notFound('Booking request not found');

  if (booking.status !== 'PENDING') {
    throw ApiError.badRequest(`Booking request is already ${booking.status}`);
  }

  const room = await Room.findById(booking.roomId);
  if (!room) throw ApiError.notFound('Requested room no longer exists');

  // Ensure a Student record exists for the customer
  let student = await Student.findOne({ userId: booking.customerId._id });
  if (!student) {
    student = await Student.findOne({ email: booking.customerId.email });
    if (student) {
      student.userId = booking.customerId._id;
      await student.save();
    } else {
      student = await Student.create({
        userId: booking.customerId._id,
        fullName: booking.customerId.name,
        phone: booking.customerId.phone,
        email: booking.customerId.email,
        joiningDate: booking.requestedMoveInDate || new Date(),
      });
    }
  }

  // Pick chosen bedId -> preferredBedId -> first AVAILABLE bed in room
  let targetBedId = req.body.bedId || booking.preferredBedId;
  if (targetBedId) {
    const check = await Bed.findOne({ _id: targetBedId, roomId: room._id });
    if (!check || check.status !== 'AVAILABLE') {
      throw ApiError.conflict('Selected bed is not available for allocation');
    }
  } else {
    const firstAvailable = await Bed.findOne({ roomId: room._id, status: 'AVAILABLE' }).sort({
      bedNumber: 1,
    });
    if (!firstAvailable) {
      throw ApiError.conflict('No available beds remaining in this room');
    }
    targetBedId = firstAvailable._id;
  }

  const allocation = await allocateBed({
    studentId: student._id,
    customerId: booking.customerId._id,
    roomId: room._id,
    bedId: targetBedId,
    bookingRequestId: booking._id,
    startDate: req.body.startDate || booking.requestedMoveInDate || new Date(),
    monthlyRent: req.body.monthlyRent !== undefined ? req.body.monthlyRent : room.rentPerBed,
    securityDeposit: req.body.securityDeposit || 0,
    adminUserId: req.user._id,
  });

  const updatedBooking = await BookingRequest.findById(booking._id)
    .populate('customerId', 'name email phone')
    .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
    .populate('preferredBedId', 'bedLabel bedNumber');

  const populatedAllocation = await Allocation.findById(allocation._id)
    .populate('studentId', 'fullName email phone')
    .populate('roomId', 'roomNumber')
    .populate('bedId', 'bedLabel');

  return sendSuccess(res, {
    message: 'Booking request approved and bed allocated successfully',
    data: {
      booking: updatedBooking,
      allocation: populatedAllocation,
    },
  });
});

const rejectBooking = asyncHandler(async (req, res) => {
  const booking = await BookingRequest.findById(req.params.id);
  if (!booking) throw ApiError.notFound('Booking request not found');

  if (booking.status !== 'PENDING') {
    throw ApiError.badRequest(`Booking request is already ${booking.status}`);
  }

  booking.status = 'REJECTED';
  booking.reviewedBy = req.user._id;
  booking.reviewedAt = new Date();
  booking.rejectionReason = req.body.rejectionReason;
  await booking.save();

  return sendSuccess(res, {
    message: 'Booking request rejected',
    data: booking,
  });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await BookingRequest.findById(req.params.id);
  if (!booking) throw ApiError.notFound('Booking request not found');

  const isOwner = String(booking.customerId) === String(req.user._id);
  if (req.user.role !== 'ADMIN' && !isOwner) {
    throw ApiError.forbidden('You can only cancel your own booking requests');
  }

  if (booking.status !== 'PENDING') {
    throw ApiError.badRequest(`Only PENDING booking requests can be cancelled (current: ${booking.status})`);
  }

  booking.status = 'CANCELLED';
  await booking.save();

  return sendSuccess(res, {
    message: 'Booking request cancelled successfully',
    data: booking,
  });
});

module.exports = {
  createBookingRequest,
  getMyBookings,
  listAllBookings,
  getBookingById,
  approveBooking,
  rejectBooking,
  cancelBooking,
};
