const Room = require('../models/Room');
const Bed = require('../models/Bed');
const Allocation = require('../models/Allocation');

const computeRoomMetrics = (room, bedsForRoom, activeAllocationsForRoom) => {
  const occupiedBedIds = new Set(activeAllocationsForRoom.map((a) => String(a.bedId)));
  const totalBeds = room.capacity;

  let occupiedBeds = 0;
  let reservedBeds = 0;
  let maintenanceBeds = 0;
  let availableBedsRaw = 0;

  for (const bed of bedsForRoom) {
    const isActivelyAllocated = occupiedBedIds.has(String(bed._id)) || bed.status === 'OCCUPIED';
    if (isActivelyAllocated) {
      occupiedBeds += 1;
    } else if (bed.status === 'RESERVED') {
      reservedBeds += 1;
    } else if (bed.status === 'MAINTENANCE') {
      maintenanceBeds += 1;
    } else {
      availableBedsRaw += 1;
    }
  }

  let availabilityStatus = 'AVAILABLE';
  let availableBeds = Math.max(0, totalBeds - occupiedBeds - reservedBeds - maintenanceBeds);
  // Ensure availableBeds never exceeds actual AVAILABLE beds present
  availableBeds = Math.min(availableBeds, availableBedsRaw);

  if (!room.isActive) {
    availabilityStatus = 'INACTIVE';
    availableBeds = 0;
  } else if (room.isUnderMaintenance || (totalBeds > 0 && maintenanceBeds === totalBeds)) {
    availabilityStatus = 'MAINTENANCE';
    availableBeds = 0;
  } else if (availableBeds === 0) {
    availabilityStatus = 'FULL';
  }

  return {
    totalBeds,
    occupiedBeds,
    reservedBeds,
    maintenanceBeds,
    availableBeds,
    availabilityStatus,
  };
};

/**
 * Single reusable service method to compute availability for one room.
 */
const getRoomAvailability = async (roomId) => {
  const room = await Room.findById(roomId).populate('floorId', 'floorNumber floorName isActive').lean();
  if (!room) return null;

  const [beds, activeAllocations] = await Promise.all([
    Bed.find({ roomId: room._id }).sort({ bedNumber: 1 }).lean(),
    Allocation.find({ roomId: room._id, status: 'ACTIVE' }).select('bedId').lean(),
  ]);

  const metrics = computeRoomMetrics(room, beds, activeAllocations);
  return {
    ...room,
    ...metrics,
    beds: beds.map((b) => ({
      _id: b._id,
      bedNumber: b.bedNumber,
      bedLabel: b.bedLabel,
      status: b.status,
    })),
  };
};

/**
 * Single reusable service method to query rooms with real-time bed availability,
 * filtering, sorting, and pagination.
 */
const getRoomsWithAvailability = async ({
  floorNumber,
  floorId,
  sharingType,
  airConditioning,
  minRent,
  maxRent,
  availableOnly,
  status,
  search,
  includeInactive = false,
  sortBy = 'roomNumber',
  sortOrder = 'asc',
  page = 1,
  limit = 25,
} = {}) => {
  const roomQuery = {};

  if (!includeInactive) {
    roomQuery.isActive = true;
  }

  if (floorId) {
    roomQuery.floorId = floorId;
  }
  if (sharingType) {
    roomQuery.sharingType = Number(sharingType);
  }
  if (airConditioning) {
    roomQuery.airConditioning = airConditioning;
  }
  if (minRent !== undefined || maxRent !== undefined) {
    roomQuery.rentPerBed = {};
    if (minRent !== undefined && minRent !== '') roomQuery.rentPerBed.$gte = Number(minRent);
    if (maxRent !== undefined && maxRent !== '') roomQuery.rentPerBed.$lte = Number(maxRent);
    if (Object.keys(roomQuery.rentPerBed).length === 0) delete roomQuery.rentPerBed;
  }
  if (search) {
    roomQuery.roomNumber = { $regex: String(search).trim(), $options: 'i' };
  }

  const sortFieldMap = {
    rentPerBed: 'rentPerBed',
    roomNumber: 'roomNumber',
    sharingType: 'sharingType',
    createdAt: 'createdAt',
  };
  const resolvedSortField = sortFieldMap[sortBy] || 'roomNumber';
  const resolvedOrder = sortOrder === 'desc' ? -1 : 1;

  const rooms = await Room.find(roomQuery)
    .populate('floorId', 'floorNumber floorName isActive')
    .sort({ [resolvedSortField]: resolvedOrder })
    .lean();

  const filteredByFloor = floorNumber
    ? rooms.filter((r) => r.floorId && r.floorId.floorNumber === Number(floorNumber))
    : rooms;

  const roomIds = filteredByFloor.map((r) => r._id);
  const [allBeds, allActiveAllocations] = await Promise.all([
    Bed.find({ roomId: { $in: roomIds } }).sort({ bedNumber: 1 }).lean(),
    Allocation.find({ roomId: { $in: roomIds }, status: 'ACTIVE' }).select('roomId bedId').lean(),
  ]);

  const bedsByRoom = new Map();
  for (const bed of allBeds) {
    const key = String(bed.roomId);
    if (!bedsByRoom.has(key)) bedsByRoom.set(key, []);
    bedsByRoom.get(key).push(bed);
  }

  const allocsByRoom = new Map();
  for (const alloc of allActiveAllocations) {
    const key = String(alloc.roomId);
    if (!allocsByRoom.has(key)) allocsByRoom.set(key, []);
    allocsByRoom.get(key).push(alloc);
  }

  let enriched = filteredByFloor.map((room) => {
    const key = String(room._id);
    const bedsForRoom = bedsByRoom.get(key) || [];
    const allocsForRoom = allocsByRoom.get(key) || [];
    const metrics = computeRoomMetrics(room, bedsForRoom, allocsForRoom);

    return {
      ...room,
      ...metrics,
      beds: bedsForRoom.map((b) => ({
        _id: b._id,
        bedNumber: b.bedNumber,
        bedLabel: b.bedLabel,
        status: b.status,
      })),
    };
  });

  if (sortBy === 'floor') {
    enriched.sort((a, b) => {
      const fa = a.floorId?.floorNumber || 0;
      const fb = b.floorId?.floorNumber || 0;
      return resolvedOrder * (fa - fb) || a.roomNumber.localeCompare(b.roomNumber);
    });
  }

  if (availableOnly === true || availableOnly === 'true') {
    enriched = enriched.filter((r) => r.availabilityStatus === 'AVAILABLE' && r.availableBeds > 0);
  }

  if (status) {
    enriched = enriched.filter((r) => r.availabilityStatus === String(status).toUpperCase());
  }

  const total = enriched.length;
  const safeLimit = Math.max(1, Number(limit) || 25);
  const safePage = Math.max(1, Number(page) || 1);
  const start = (safePage - 1) * safeLimit;
  const paginated = enriched.slice(start, start + safeLimit);

  return {
    rooms: paginated,
    total,
    page: safePage,
    limit: safeLimit,
  };
};

/**
 * Building-wide availability summary for public, customer, and admin dashboards.
 */
const getBuildingAvailabilitySummary = async () => {
  const { rooms } = await getRoomsWithAvailability({
    includeInactive: true,
    limit: 1000,
    page: 1,
  });

  const activeRooms = rooms.filter((r) => r.isActive);
  let totalBeds = 0;
  let occupiedBeds = 0;
  let reservedBeds = 0;
  let maintenanceBeds = 0;
  let availableBeds = 0;
  let fullRooms = 0;
  let availableRooms = 0;
  let availableAcRooms = 0;
  let availableNonAcRooms = 0;
  let availableAcBeds = 0;
  let availableNonAcBeds = 0;

  for (const r of activeRooms) {
    totalBeds += r.totalBeds;
    occupiedBeds += r.occupiedBeds;
    reservedBeds += r.reservedBeds;
    maintenanceBeds += r.maintenanceBeds;
    availableBeds += r.availableBeds;

    if (r.availabilityStatus === 'FULL') fullRooms += 1;
    if (r.availabilityStatus === 'AVAILABLE') {
      availableRooms += 1;
      if (r.airConditioning === 'AC') {
        availableAcRooms += 1;
        availableAcBeds += r.availableBeds;
      } else {
        availableNonAcRooms += 1;
        availableNonAcBeds += r.availableBeds;
      }
    }
  }

  const occupancyPercentage = totalBeds > 0 ? Number(((occupiedBeds / totalBeds) * 100).toFixed(1)) : 0;

  return {
    totalRooms: activeRooms.length,
    availableRooms,
    fullRooms,
    totalBeds,
    occupiedBeds,
    reservedBeds,
    maintenanceBeds,
    availableBeds,
    availableAcRooms,
    availableNonAcRooms,
    availableAcBeds,
    availableNonAcBeds,
    occupancyPercentage,
  };
};

module.exports = {
  computeRoomMetrics,
  getRoomAvailability,
  getRoomsWithAvailability,
  getBuildingAvailabilitySummary,
};
