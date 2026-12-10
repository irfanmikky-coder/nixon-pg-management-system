const Floor = require('../models/Floor');
const Room = require('../models/Room');
const Bed = require('../models/Bed');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listFloors = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.activeOnly === 'true') {
    filter.isActive = true;
  }

  const floors = await Floor.find(filter).sort({ floorNumber: 1 }).lean();
  const rooms = await Room.find({ floorId: { $in: floors.map((f) => f._id) } }).lean();
  const beds = await Bed.find({ roomId: { $in: rooms.map((r) => r._id) } }).lean();

  const roomsByFloor = new Map();
  for (const room of rooms) {
    const k = String(room.floorId);
    if (!roomsByFloor.has(k)) roomsByFloor.set(k, []);
    roomsByFloor.get(k).push(room);
  }

  const bedsByRoom = new Map();
  for (const bed of beds) {
    const k = String(bed.roomId);
    if (!bedsByRoom.has(k)) bedsByRoom.set(k, []);
    bedsByRoom.get(k).push(bed);
  }

  const enriched = floors.map((floor) => {
    const floorRooms = roomsByFloor.get(String(floor._id)) || [];
    let totalBeds = 0;
    let availableBeds = 0;
    let occupiedBeds = 0;

    for (const r of floorRooms) {
      const rBeds = bedsByRoom.get(String(r._id)) || [];
      totalBeds += rBeds.length;
      availableBeds += rBeds.filter((b) => b.status === 'AVAILABLE').length;
      occupiedBeds += rBeds.filter((b) => b.status === 'OCCUPIED').length;
    }

    return {
      ...floor,
      roomCount: floorRooms.length,
      totalBeds,
      availableBeds,
      occupiedBeds,
    };
  });

  return sendSuccess(res, {
    message: 'Floors retrieved successfully',
    data: enriched,
  });
});

const getFloor = asyncHandler(async (req, res) => {
  const floor = await Floor.findById(req.params.id).lean();
  if (!floor) throw ApiError.notFound('Floor not found');

  const rooms = await Room.find({ floorId: floor._id }).sort({ roomNumber: 1 }).lean();
  return sendSuccess(res, {
    message: 'Floor retrieved successfully',
    data: { ...floor, rooms },
  });
});

const createFloor = asyncHandler(async (req, res) => {
  const { floorNumber, floorName, description, isActive } = req.body;
  const floor = await Floor.create({
    floorNumber,
    floorName,
    description,
    isActive: isActive !== undefined ? isActive : true,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Floor created successfully',
    data: floor,
  });
});

const updateFloor = asyncHandler(async (req, res) => {
  const floor = await Floor.findById(req.params.id);
  if (!floor) throw ApiError.notFound('Floor not found');

  const allowed = ['floorNumber', 'floorName', 'description', 'isActive'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      floor[key] = req.body[key];
    }
  }
  await floor.save();

  return sendSuccess(res, {
    message: 'Floor updated successfully',
    data: floor,
  });
});

const deleteFloor = asyncHandler(async (req, res) => {
  const floor = await Floor.findById(req.params.id);
  if (!floor) throw ApiError.notFound('Floor not found');

  const roomCount = await Room.countDocuments({ floorId: floor._id });
  if (roomCount > 0) {
    throw ApiError.conflict(
      'Cannot delete floor that still contains rooms. Remove or deactivate rooms first.'
    );
  }

  await floor.deleteOne();
  return sendSuccess(res, {
    message: 'Floor deleted successfully',
    data: null,
  });
});

module.exports = {
  listFloors,
  getFloor,
  createFloor,
  updateFloor,
  deleteFloor,
};
