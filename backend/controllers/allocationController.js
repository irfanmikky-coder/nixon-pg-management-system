const Allocation = require('../models/Allocation');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { allocateBed, vacateAllocation } = require('../services/allocationService');

const listAllocations = asyncHandler(async (req, res) => {
  const { status, roomId, studentId, page = 1, limit = 25 } = req.query;
  const filter = {};
  if (status) filter.status = String(status).toUpperCase();
  if (roomId) filter.roomId = roomId;
  if (studentId) filter.studentId = studentId;

  const safeLimit = Math.max(1, Number(limit) || 25);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [allocations, total] = await Promise.all([
    Allocation.find(filter)
      .populate('studentId', 'fullName email phone isActive')
      .populate('roomId', 'roomNumber sharingType airConditioning floorId')
      .populate('bedId', 'bedLabel bedNumber status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Allocation.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Allocations retrieved successfully',
    data: allocations,
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const getMyAllocations = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  const query = student
    ? { $or: [{ customerId: req.user._id }, { studentId: student._id }] }
    : { customerId: req.user._id };

  const allocations = await Allocation.find(query)
    .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed floorId')
    .populate('bedId', 'bedLabel bedNumber')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Your allocations retrieved successfully',
    data: allocations,
  });
});

const getAllocationById = asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id)
    .populate('studentId', 'fullName email phone userId')
    .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
    .populate('bedId', 'bedLabel bedNumber status')
    .lean();

  if (!allocation) throw ApiError.notFound('Allocation record not found');

  const isOwner =
    String(allocation.customerId || '') === String(req.user._id) ||
    String(allocation.studentId?.userId || '') === String(req.user._id);

  if (req.user.role !== 'ADMIN' && !isOwner) {
    throw ApiError.forbidden('You do not have permission to view this allocation');
  }

  return sendSuccess(res, {
    message: 'Allocation retrieved successfully',
    data: allocation,
  });
});

const createAllocation = asyncHandler(async (req, res) => {
  const { studentId, roomId, bedId, startDate, monthlyRent, securityDeposit } = req.body;

  const allocation = await allocateBed({
    studentId,
    roomId,
    bedId,
    startDate: startDate || new Date(),
    monthlyRent,
    securityDeposit: securityDeposit || 0,
    adminUserId: req.user._id,
  });

  const populated = await Allocation.findById(allocation._id)
    .populate('studentId', 'fullName email phone')
    .populate('roomId', 'roomNumber sharingType airConditioning')
    .populate('bedId', 'bedLabel bedNumber status');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Bed allocated successfully',
    data: populated,
  });
});

const vacate = asyncHandler(async (req, res) => {
  const endDate = req.body.endDate ? new Date(req.body.endDate) : new Date();
  const allocation = await vacateAllocation(req.params.id, endDate);

  const populated = await Allocation.findById(allocation._id)
    .populate('studentId', 'fullName email phone')
    .populate('roomId', 'roomNumber')
    .populate('bedId', 'bedLabel status');

  return sendSuccess(res, {
    message: 'Bed vacated successfully',
    data: populated,
  });
});

module.exports = {
  listAllocations,
  getMyAllocations,
  getAllocationById,
  createAllocation,
  vacate,
};
