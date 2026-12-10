const RentRecord = require('../models/RentRecord');
const Allocation = require('../models/Allocation');
const Student = require('../models/Student');
const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { generateMonthlyRentRecords, computeRentStatus } = require('../services/rentService');

const listRentRecords = asyncHandler(async (req, res) => {
  const { month, year, status, studentId, page = 1, limit = 25 } = req.query;
  const filter = {};
  if (month) filter.month = Number(month);
  if (year) filter.year = Number(year);
  if (status) filter.status = String(status).toUpperCase();
  if (studentId) filter.studentId = studentId;

  const safeLimit = Math.max(1, Number(limit) || 25);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [records, total] = await Promise.all([
    RentRecord.find(filter)
      .populate('studentId', 'fullName email phone')
      .populate({
        path: 'allocationId',
        select: 'roomId bedId monthlyRent status',
        populate: [
          { path: 'roomId', select: 'roomNumber' },
          { path: 'bedId', select: 'bedLabel' },
        ],
      })
      .sort({ year: -1, month: -1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    RentRecord.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Rent records retrieved successfully',
    data: records,
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const getMyRentRecords = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  if (!student) {
    return sendSuccess(res, {
      message: 'No rent records found',
      data: [],
    });
  }

  const records = await RentRecord.find({ studentId: student._id })
    .populate({
      path: 'allocationId',
      select: 'roomId bedId status',
      populate: [
        { path: 'roomId', select: 'roomNumber' },
        { path: 'bedId', select: 'bedLabel' },
      ],
    })
    .sort({ year: -1, month: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Your rent records retrieved successfully',
    data: records,
  });
});

const getRentRecordById = asyncHandler(async (req, res) => {
  const record = await RentRecord.findById(req.params.id)
    .populate('studentId', 'fullName email phone userId')
    .populate({
      path: 'allocationId',
      populate: [
        { path: 'roomId', select: 'roomNumber' },
        { path: 'bedId', select: 'bedLabel' },
      ],
    })
    .lean();

  if (!record) throw ApiError.notFound('Rent record not found');

  const isOwner = String(record.studentId?.userId || '') === String(req.user._id);
  if (req.user.role !== 'ADMIN' && !isOwner) {
    throw ApiError.forbidden('You do not have permission to view this rent record');
  }

  const payments = await Payment.find({ rentRecordId: record._id })
    .populate('recordedBy', 'name')
    .sort({ paymentDate: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Rent record retrieved successfully',
    data: { ...record, payments },
  });
});

const generateMonthlyRent = asyncHandler(async (req, res) => {
  const { month, year, dueDay, prorate } = req.body;
  const result = await generateMonthlyRentRecords({ month, year, dueDay, prorate });

  return sendSuccess(res, {
    statusCode: 201,
    message: `Generated ${result.createdCount} rent record(s) (${result.skippedCount} skipped as existing or future start)`,
    data: result,
  });
});

const createRentRecord = asyncHandler(async (req, res) => {
  const { allocationId, month, year, amountDue, dueDate, notes } = req.body;

  const allocation = await Allocation.findById(allocationId);
  if (!allocation) throw ApiError.notFound('Allocation not found');

  const resolvedDue = amountDue !== undefined ? Number(amountDue) : allocation.monthlyRent;
  const { balance, status } = computeRentStatus({
    amountDue: resolvedDue,
    amountPaid: 0,
    dueDate,
  });

  const record = await RentRecord.create({
    studentId: allocation.studentId,
    allocationId: allocation._id,
    month: Number(month),
    year: Number(year),
    amountDue: resolvedDue,
    amountPaid: 0,
    balance,
    dueDate,
    status,
    notes: notes || '',
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Rent record created successfully',
    data: record,
  });
});

const updateRentRecord = asyncHandler(async (req, res) => {
  const record = await RentRecord.findById(req.params.id);
  if (!record) throw ApiError.notFound('Rent record not found');

  if (req.body.amountDue !== undefined) {
    const newAmountDue = Number(req.body.amountDue);
    if (newAmountDue < record.amountPaid) {
      throw ApiError.badRequest(
        `Amount due (${newAmountDue}) cannot be less than already paid amount (${record.amountPaid})`
      );
    }
    record.amountDue = newAmountDue;
  }

  if (req.body.dueDate !== undefined) record.dueDate = req.body.dueDate;
  if (req.body.notes !== undefined) record.notes = req.body.notes;

  const { balance, status } = computeRentStatus({
    amountDue: record.amountDue,
    amountPaid: record.amountPaid,
    dueDate: record.dueDate,
  });
  record.balance = balance;
  record.status = status;
  await record.save();

  return sendSuccess(res, {
    message: 'Rent record updated successfully',
    data: record,
  });
});

const getRentSummary = asyncHandler(async (req, res) => {
  const match = {};
  if (req.query.month) match.month = Number(req.query.month);
  if (req.query.year) match.year = Number(req.query.year);

  const summary = await RentRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalDue: { $sum: '$amountDue' },
        totalPaid: { $sum: '$amountPaid' },
        totalBalance: { $sum: '$balance' },
      },
    },
  ]);

  return sendSuccess(res, {
    message: 'Rent summary retrieved successfully',
    data: summary,
  });
});

module.exports = {
  listRentRecords,
  getMyRentRecords,
  getRentRecordById,
  generateMonthlyRent,
  createRentRecord,
  updateRentRecord,
  getRentSummary,
};
