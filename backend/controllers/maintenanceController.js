const Maintenance = require('../models/Maintenance');
const Room = require('../models/Room');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listMaintenance = asyncHandler(async (req, res) => {
  const { status, priority, roomId, page = 1, limit = 25 } = req.query;
  const filter = {};
  if (status) filter.status = String(status).toUpperCase();
  if (priority) filter.priority = String(priority).toUpperCase();
  if (roomId) filter.roomId = roomId;

  const safeLimit = Math.max(1, Number(limit) || 25);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [records, total] = await Promise.all([
    Maintenance.find(filter)
      .populate('roomId', 'roomNumber floorId')
      .sort({ reportedDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Maintenance.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Maintenance records retrieved successfully',
    data: records,
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const createMaintenance = asyncHandler(async (req, res) => {
  const { roomId, title, description, category, priority, status, expenseAmount, reportedDate } =
    req.body;

  if (roomId) {
    const room = await Room.findById(roomId);
    if (!room) throw ApiError.notFound('Selected room not found');
  }

  const resolvedStatus = status || 'OPEN';
  const record = await Maintenance.create({
    roomId: roomId || null,
    title,
    description: description || '',
    category: category || 'OTHER',
    priority: priority || 'MEDIUM',
    status: resolvedStatus,
    expenseAmount: Number(expenseAmount) || 0,
    reportedDate: reportedDate || new Date(),
    completedDate: resolvedStatus === 'COMPLETED' ? new Date() : null,
  });

  const populated = await Maintenance.findById(record._id).populate('roomId', 'roomNumber');
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Maintenance request logged successfully',
    data: populated,
  });
});

const updateMaintenance = asyncHandler(async (req, res) => {
  const record = await Maintenance.findById(req.params.id);
  if (!record) throw ApiError.notFound('Maintenance record not found');

  const allowed = ['roomId', 'title', 'description', 'category', 'priority', 'status', 'expenseAmount'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      record[key] = req.body[key] === '' && key === 'roomId' ? null : req.body[key];
    }
  }

  if (record.status === 'COMPLETED' && !record.completedDate) {
    record.completedDate = new Date();
  } else if (record.status !== 'COMPLETED') {
    record.completedDate = null;
  }

  await record.save();
  const populated = await Maintenance.findById(record._id).populate('roomId', 'roomNumber');

  return sendSuccess(res, {
    message: 'Maintenance record updated successfully',
    data: populated,
  });
});

const deleteMaintenance = asyncHandler(async (req, res) => {
  const record = await Maintenance.findById(req.params.id);
  if (!record) throw ApiError.notFound('Maintenance record not found');

  await record.deleteOne();
  return sendSuccess(res, {
    message: 'Maintenance record deleted successfully',
    data: null,
  });
});

module.exports = {
  listMaintenance,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
};
