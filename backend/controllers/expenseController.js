const Expense = require('../models/Expense');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { safeDeleteUpload } = require('../middleware/uploadMiddleware');

const listExpenses = asyncHandler(async (req, res) => {
  const { category, startDate, endDate, includeVoided, page = 1, limit = 25 } = req.query;
  const filter = {};

  if (includeVoided !== 'true') {
    filter.isVoided = false;
  }
  if (category) {
    filter.category = String(category).toUpperCase();
  }
  if (startDate || endDate) {
    filter.expenseDate = {};
    if (startDate) filter.expenseDate.$gte = new Date(startDate);
    if (endDate) filter.expenseDate.$lte = new Date(endDate);
  }

  const safeLimit = Math.max(1, Number(limit) || 25);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [expenses, total, totalAmountAgg] = await Promise.all([
    Expense.find(filter)
      .populate('recordedBy', 'name email')
      .sort({ expenseDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Expense.countDocuments(filter),
    Expense.aggregate([
      { $match: { ...filter, isVoided: false } },
      { $group: { _id: null, totalAmount: { $sum: '$amount' } } },
    ]),
  ]);

  return sendSuccess(res, {
    message: 'Expenses retrieved successfully',
    data: {
      items: expenses,
      totalAmount: totalAmountAgg[0]?.totalAmount || 0,
    },
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const createExpense = asyncHandler(async (req, res) => {
  const { category, description, amount, expenseDate, paymentMethod } = req.body;

  const expense = await Expense.create({
    category,
    description,
    amount: Number(amount),
    expenseDate: expenseDate || new Date(),
    paymentMethod: paymentMethod || 'CASH',
    receipt: req.file
      ? {
          fileName: req.file.filename,
          filePath: `/uploads/receipts/${req.file.filename}`,
          mimeType: req.file.mimetype,
        }
      : undefined,
    recordedBy: req.user._id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Expense recorded successfully',
    data: expense,
  });
});

const updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  if (!expense) throw ApiError.notFound('Expense record not found');

  const allowed = ['category', 'description', 'amount', 'expenseDate', 'paymentMethod'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      expense[key] = req.body[key];
    }
  }
  await expense.save();

  return sendSuccess(res, {
    message: 'Expense updated successfully',
    data: expense,
  });
});

const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  if (!expense) throw ApiError.notFound('Expense record not found');

  // Preserve financial audit trail by voiding unless permanent purge requested on empty/test
  if (req.query.void !== 'false') {
    expense.isVoided = true;
    expense.voidReason = req.body?.voidReason || 'Voided by Admin';
    await expense.save();
    return sendSuccess(res, {
      message: 'Expense voided with audit history preserved',
      data: expense,
    });
  }

  if (expense.receipt?.fileName) {
    safeDeleteUpload('receipts', expense.receipt.fileName);
  }
  await expense.deleteOne();

  return sendSuccess(res, {
    message: 'Expense deleted successfully',
    data: null,
  });
});

module.exports = {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};
