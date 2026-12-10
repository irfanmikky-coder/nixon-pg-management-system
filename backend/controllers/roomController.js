const Room = require('../models/Room');
const Floor = require('../models/Floor');
const Bed = require('../models/Bed');
const Allocation = require('../models/Allocation');
const BookingRequest = require('../models/BookingRequest');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { getRoomAvailability, getRoomsWithAvailability } = require('../services/availabilityService');
const { safeDeleteUpload } = require('../middleware/uploadMiddleware');
const { BED_LETTERS } = require('../seeders/seedConfig');

const listRooms = asyncHandler(async (req, res) => {
  const {
    floorNumber,
    floorId,
    sharingType,
    airConditioning,
    minRent,
    maxRent,
    availableOnly,
    status,
    search,
    includeInactive,
    sortBy,
    sortOrder,
    page = 1,
    limit = 25,
  } = req.query;

  const isAdmin = req.user && req.user.role === 'ADMIN';

  const result = await getRoomsWithAvailability({
    floorNumber,
    floorId,
    sharingType,
    airConditioning,
    minRent,
    maxRent,
    availableOnly,
    status,
    search,
    includeInactive: isAdmin && includeInactive === 'true',
    sortBy,
    sortOrder,
    page,
    limit,
  });

  return sendSuccess(res, {
    message: 'Rooms retrieved successfully',
    data: result.rooms,
    pagination: buildPagination({
      page: result.page,
      limit: result.limit,
      total: result.total,
    }),
  });
});

const getRoom = asyncHandler(async (req, res) => {
  const room = await getRoomAvailability(req.params.id);
  if (!room) throw ApiError.notFound('Room not found');
  return sendSuccess(res, {
    message: 'Room details retrieved successfully',
    data: room,
  });
});

const createRoom = asyncHandler(async (req, res) => {
  const {
    roomNumber,
    floorId,
    sharingType,
    capacity,
    airConditioning,
    rentPerBed,
    description,
    amenities,
    isActive,
    isUnderMaintenance,
  } = req.body;

  const floor = await Floor.findById(floorId);
  if (!floor) throw ApiError.notFound('Selected floor not found');

  const resolvedSharing = Number(sharingType);
  const resolvedCapacity = capacity !== undefined ? Number(capacity) : resolvedSharing;
  if (resolvedCapacity !== resolvedSharing) {
    throw ApiError.unprocessable('Room capacity must match the configured sharing type');
  }

  const room = await Room.create({
    roomNumber,
    floorId,
    sharingType: resolvedSharing,
    capacity: resolvedCapacity,
    airConditioning,
    rentPerBed: Number(rentPerBed),
    description: description || '',
    amenities: Array.isArray(amenities) ? amenities : [],
    isActive: isActive !== undefined ? isActive : true,
    isUnderMaintenance: isUnderMaintenance !== undefined ? isUnderMaintenance : false,
  });

  // Automatically create exact number of beds for the new room
  const bedDocs = [];
  for (let i = 1; i <= resolvedCapacity; i += 1) {
    const letter = BED_LETTERS[i - 1] || String(i);
    bedDocs.push({
      bedNumber: i,
      roomId: room._id,
      bedLabel: `${room.roomNumber}-${letter}`,
      status: room.isUnderMaintenance ? 'MAINTENANCE' : 'AVAILABLE',
    });
  }
  await Bed.insertMany(bedDocs);

  const enriched = await getRoomAvailability(room._id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Room and beds created successfully',
    data: enriched,
  });
});

const updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw ApiError.notFound('Room not found');

  const activeAllocationsCount = await Allocation.countDocuments({
    roomId: room._id,
    status: 'ACTIVE',
  });

  const nextSharing =
    req.body.sharingType !== undefined ? Number(req.body.sharingType) : room.sharingType;
  const nextCapacity =
    req.body.capacity !== undefined ? Number(req.body.capacity) : nextSharing;

  if (nextCapacity !== nextSharing) {
    throw ApiError.unprocessable('Room capacity must match sharing type');
  }

  if (nextCapacity < activeAllocationsCount) {
    throw ApiError.conflict(
      `Cannot reduce room capacity to ${nextCapacity}; ${activeAllocationsCount} bed(s) are currently occupied`
    );
  }

  const prevCapacity = room.capacity;

  const fields = [
    'roomNumber',
    'floorId',
    'airConditioning',
    'rentPerBed',
    'description',
    'amenities',
    'isActive',
    'isUnderMaintenance',
  ];
  for (const key of fields) {
    if (req.body[key] !== undefined) {
      room[key] = req.body[key];
    }
  }
  room.sharingType = nextSharing;
  room.capacity = nextCapacity;
  await room.save();

  // Adjust beds if capacity changed
  if (nextCapacity > prevCapacity) {
    for (let i = prevCapacity + 1; i <= nextCapacity; i += 1) {
      const letter = BED_LETTERS[i - 1] || String(i);
      const exists = await Bed.findOne({ roomId: room._id, bedNumber: i });
      if (!exists) {
        await Bed.create({
          bedNumber: i,
          roomId: room._id,
          bedLabel: `${room.roomNumber}-${letter}`,
          status: room.isUnderMaintenance ? 'MAINTENANCE' : 'AVAILABLE',
        });
      }
    }
  } else if (nextCapacity < prevCapacity) {
    const removableBeds = await Bed.find({
      roomId: room._id,
      bedNumber: { $gt: nextCapacity },
    });
    for (const b of removableBeds) {
      if (b.status === 'OCCUPIED') {
        throw ApiError.conflict(`Cannot remove occupied bed ${b.bedLabel}`);
      }
    }
    await Bed.deleteMany({ roomId: room._id, bedNumber: { $gt: nextCapacity } });
  }

  const enriched = await getRoomAvailability(room._id);
  return sendSuccess(res, {
    message: 'Room updated successfully',
    data: enriched,
  });
});

const uploadRoomImages = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    if (req.files) {
      req.files.forEach((f) => safeDeleteUpload('rooms', f.filename));
    }
    throw ApiError.notFound('Room not found');
  }

  if (!req.files || req.files.length === 0) {
    throw ApiError.badRequest('Please select at least one room image to upload');
  }

  const imagePaths = req.files.map((file) => `/uploads/rooms/${file.filename}`);
  room.images = [...room.images, ...imagePaths];
  await room.save();

  const enriched = await getRoomAvailability(room._id);
  return sendSuccess(res, {
    message: 'Room images uploaded successfully',
    data: enriched,
  });
});

const deleteRoomImage = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw ApiError.notFound('Room not found');

  const { filename } = req.params;
  const targetUrl = `/uploads/rooms/${filename}`;
  room.images = room.images.filter((img) => img !== targetUrl);
  await room.save();
  safeDeleteUpload('rooms', filename);

  return sendSuccess(res, {
    message: 'Room image removed successfully',
    data: room,
  });
});

const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw ApiError.notFound('Room not found');

  const activeAllocations = await Allocation.countDocuments({
    roomId: room._id,
    status: 'ACTIVE',
  });
  if (activeAllocations > 0) {
    throw ApiError.conflict('Cannot delete room while beds have active allocations');
  }

  const historicalAllocations = await Allocation.countDocuments({ roomId: room._id });
  const pendingBookings = await BookingRequest.countDocuments({
    roomId: room._id,
    status: 'PENDING',
  });

  if (historicalAllocations > 0 || pendingBookings > 0) {
    room.isActive = false;
    await room.save();
    return sendSuccess(res, {
      message: 'Room has historical records and was deactivated instead of permanently deleted',
      data: room,
    });
  }

  room.images.forEach((img) => safeDeleteUpload('rooms', img.split('/').pop()));
  await Bed.deleteMany({ roomId: room._id });
  await room.deleteOne();

  return sendSuccess(res, {
    message: 'Room deleted successfully',
    data: null,
  });
});

module.exports = {
  listRooms,
  getRoom,
  createRoom,
  updateRoom,
  uploadRoomImages,
  deleteRoomImage,
  deleteRoom,
};
