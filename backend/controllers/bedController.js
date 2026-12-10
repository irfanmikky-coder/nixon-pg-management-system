const Bed = require('../models/Bed');
const Room = require('../models/Room');
const Allocation = require('../models/Allocation');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listBeds = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.roomId) filter.roomId = req.query.roomId;
  if (req.query.status) filter.status = String(req.query.status).toUpperCase();

  const beds = await Bed.find(filter)
    .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed floorId')
    .sort({ bedLabel: 1 })
    .lean();

  return sendSuccess(res, {
    message: 'Beds retrieved successfully',
    data: beds,
  });
});

const getBedsByRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.roomId).lean();
  if (!room) throw ApiError.notFound('Room not found');

  const beds = await Bed.find({ roomId: room._id }).sort({ bedNumber: 1 }).lean();
  return sendSuccess(res, {
    message: 'Room beds retrieved successfully',
    data: beds,
  });
});

const getBed = asyncHandler(async (req, res) => {
  const bed = await Bed.findById(req.params.id)
    .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
    .lean();
  if (!bed) throw ApiError.notFound('Bed not found');

  return sendSuccess(res, {
    message: 'Bed details retrieved successfully',
    data: bed,
  });
});

const createBed = asyncHandler(async (req, res) => {
  const { roomId, bedNumber, bedLabel, status } = req.body;
  const room = await Room.findById(roomId);
  if (!room) throw ApiError.notFound('Room not found');

  const currentCount = await Bed.countDocuments({ roomId: room._id });
  if (currentCount >= room.capacity) {
    throw ApiError.conflict(
      `Room ${room.roomNumber} already has ${currentCount} beds matching its capacity (${room.capacity})`
    );
  }

  const bed = await Bed.create({
    roomId: room._id,
    bedNumber,
    bedLabel,
    status: status || 'AVAILABLE',
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Bed created successfully',
    data: bed,
  });
});

const updateBed = asyncHandler(async (req, res) => {
  const bed = await Bed.findById(req.params.id);
  if (!bed) throw ApiError.notFound('Bed not found');

  const activeAllocation = await Allocation.findOne({ bedId: bed._id, status: 'ACTIVE' });
  if (activeAllocation && req.body.status && req.body.status !== 'OCCUPIED') {
    throw ApiError.conflict('Cannot change bed status while it has an active allocation. Vacate first.');
  }

  if (!activeAllocation && req.body.status === 'OCCUPIED') {
    throw ApiError.badRequest(
      'Cannot manually mark bed OCCUPIED without creating an allocation record.'
    );
  }

  if (req.body.bedLabel !== undefined) bed.bedLabel = req.body.bedLabel;
  if (req.body.status !== undefined) bed.status = req.body.status;
  await bed.save();

  return sendSuccess(res, {
    message: 'Bed updated successfully',
    data: bed,
  });
});

const deleteBed = asyncHandler(async (req, res) => {
  const bed = await Bed.findById(req.params.id);
  if (!bed) throw ApiError.notFound('Bed not found');

  const activeAllocation = await Allocation.findOne({ bedId: bed._id, status: 'ACTIVE' });
  if (activeAllocation) {
    throw ApiError.conflict('Cannot delete a bed with an active allocation');
  }

  const anyAllocation = await Allocation.findOne({ bedId: bed._id });
  if (anyAllocation) {
    throw ApiError.conflict(
      'Cannot delete bed with historical allocations. Mark it MAINTENANCE instead if out of service.'
    );
  }

  await bed.deleteOne();
  return sendSuccess(res, {
    message: 'Bed deleted successfully',
    data: null,
  });
});

module.exports = {
  listBeds,
  getBedsByRoom,
  getBed,
  createBed,
  updateBed,
  deleteBed,
};
