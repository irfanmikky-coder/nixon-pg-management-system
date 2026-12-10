const Payment = require('../models/Payment');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { recordManualPayment } = require('../services/rentService');

const listPayments = asyncHandler(async (req, res) => {
  const { studentId, paymentMethod, page = 1, limit = 25 } = req.query;
  const filter = {};
  if (studentId) filter.studentId = studentId;
  if (paymentMethod) filter.paymentMethod = String(paymentMethod).toUpperCase();

  const safeLimit = Math.max(1, Number(limit) || 25);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate('studentId', 'fullName email phone')
      .populate('rentRecordId', 'month year amountDue amountPaid balance status')
      .populate('recordedBy', 'name email')
      .sort({ paymentDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Payment.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Payments retrieved successfully',
    data: payments,
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const getMyPayments = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  if (!student) {
    return sendSuccess(res, {
      message: 'No payments found',
      data: [],
    });
  }

  const payments = await Payment.find({ studentId: student._id })
    .populate('rentRecordId', 'month year amountDue amountPaid balance status')
    .sort({ paymentDate: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Your payment history retrieved successfully',
    data: payments,
  });
});

const getPaymentById = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate('studentId', 'fullName email phone userId')
    .populate('rentRecordId', 'month year amountDue amountPaid balance status')
    .populate('recordedBy', 'name')
    .lean();

  if (!payment) throw ApiError.notFound('Payment not found');

  const isOwner = String(payment.studentId?.userId || '') === String(req.user._id);
  if (req.user.role !== 'ADMIN' && !isOwner) {
    throw ApiError.forbidden('You do not have permission to view this payment');
  }

  return sendSuccess(res, {
    message: 'Payment details retrieved successfully',
    data: payment,
  });
});

const createPayment = asyncHandler(async (req, res) => {
  const { rentRecordId, amount, paymentMethod, transactionReference, paymentDate, notes } = req.body;

  const result = await recordManualPayment({
    rentRecordId,
    amount,
    paymentMethod,
    transactionReference,
    paymentDate: paymentDate || new Date(),
    notes,
    recordedBy: req.user._id,
  });

  const populatedPayment = await Payment.findById(result.payment._id)
    .populate('studentId', 'fullName email phone')
    .populate('rentRecordId', 'month year amountDue amountPaid balance status')
    .populate('recordedBy', 'name');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Manual payment recorded successfully',
    data: {
      payment: populatedPayment,
      rentRecord: result.rentRecord,
    },
  });
});

module.exports = {
  listPayments,
  getMyPayments,
  getPaymentById,
  createPayment,
};
