const crypto = require('crypto');
const Allocation = require('../models/Allocation');
const RentRecord = require('../models/RentRecord');
const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');

const computeRentStatus = ({ amountDue, amountPaid, dueDate }) => {
  const balance = Math.max(0, Number(amountDue) - Number(amountPaid));
  if (balance === 0) return { balance: 0, status: 'PAID' };
  if (Number(amountPaid) > 0) return { balance, status: 'PARTIAL' };
  if (new Date() > new Date(dueDate)) return { balance, status: 'OVERDUE' };
  return { balance, status: 'PENDING' };
};

/**
 * Generates monthly rent records for all ACTIVE allocations for a given month/year.
 * Skips allocations that already have a rent record for that billing month/year.
 */
const generateMonthlyRentRecords = async ({ month, year, dueDay = 5, prorate = false }) => {
  const billingMonth = Number(month);
  const billingYear = Number(year);

  if (billingMonth < 1 || billingMonth > 12) {
    throw ApiError.badRequest('Month must be between 1 and 12');
  }
  if (billingYear < 2020 || billingYear > 2100) {
    throw ApiError.badRequest('Year must be between 2020 and 2100');
  }

  const activeAllocations = await Allocation.find({ status: 'ACTIVE' }).lean();
  const daysInMonth = new Date(billingYear, billingMonth, 0).getDate();
  const safeDueDay = Math.min(Math.max(1, Number(dueDay) || 5), daysInMonth);
  const dueDate = new Date(billingYear, billingMonth - 1, safeDueDay, 23, 59, 59, 999);

  const created = [];
  const skipped = [];

  for (const alloc of activeAllocations) {
    const existing = await RentRecord.findOne({
      allocationId: alloc._id,
      month: billingMonth,
      year: billingYear,
    });

    if (existing) {
      skipped.push(alloc._id);
      continue;
    }

    // Skip if student's startDate is after the end of the target billing month
    const monthEnd = new Date(billingYear, billingMonth, 0, 23, 59, 59, 999);
    if (alloc.startDate && new Date(alloc.startDate) > monthEnd) {
      skipped.push(alloc._id);
      continue;
    }

    let amountDue = alloc.monthlyRent;
    if (prorate && alloc.startDate) {
      const start = new Date(alloc.startDate);
      if (start.getFullYear() === billingYear && start.getMonth() + 1 === billingMonth && start.getDate() > 1) {
        const remainingDays = daysInMonth - start.getDate() + 1;
        amountDue = Math.round((alloc.monthlyRent / daysInMonth) * remainingDays);
      }
    }

    const { balance, status } = computeRentStatus({ amountDue, amountPaid: 0, dueDate });

    const record = await RentRecord.create({
      studentId: alloc.studentId,
      allocationId: alloc._id,
      month: billingMonth,
      year: billingYear,
      amountDue,
      amountPaid: 0,
      balance,
      dueDate,
      status,
    });
    created.push(record);
  }

  return {
    createdCount: created.length,
    skippedCount: skipped.length,
    records: created,
  };
};

/**
 * Records a manual payment (CASH, UPI, BANK_TRANSFER, OTHER) against a RentRecord.
 * Supports partial payments and strictly prevents overpayment beyond remaining balance.
 */
const recordManualPayment = async ({
  rentRecordId,
  amount,
  paymentMethod,
  transactionReference = '',
  paymentDate = new Date(),
  notes = '',
  recordedBy,
}) => {
  const payAmount = Number(amount);
  if (!Number.isFinite(payAmount) || payAmount <= 0) {
    throw ApiError.badRequest('Payment amount must be greater than zero');
  }

  const rentRecord = await RentRecord.findById(rentRecordId);
  if (!rentRecord) {
    throw ApiError.notFound('Rent record not found');
  }

  if (rentRecord.balance <= 0 || rentRecord.status === 'PAID') {
    throw ApiError.badRequest('This rent record is already fully paid');
  }

  if (payAmount > rentRecord.balance) {
    throw ApiError.badRequest(
      `Payment amount (${payAmount}) exceeds remaining balance (${rentRecord.balance})`
    );
  }

  const newAmountPaid = rentRecord.amountPaid + payAmount;
  const { balance, status } = computeRentStatus({
    amountDue: rentRecord.amountDue,
    amountPaid: newAmountPaid,
    dueDate: rentRecord.dueDate,
  });

  const receiptSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const receiptNumber = `NPG-${rentRecord.year}${String(rentRecord.month).padStart(2, '0')}-${receiptSuffix}`;

  const payment = await Payment.create({
    studentId: rentRecord.studentId,
    rentRecordId: rentRecord._id,
    amount: payAmount,
    paymentMethod,
    transactionReference,
    paymentDate,
    notes,
    recordedBy,
    isManuallyRecorded: true,
    receiptNumber,
  });

  rentRecord.amountPaid = newAmountPaid;
  rentRecord.balance = balance;
  rentRecord.status = status;
  await rentRecord.save();

  return { payment, rentRecord };
};

module.exports = {
  computeRentStatus,
  generateMonthlyRentRecords,
  recordManualPayment,
};
