const mongoose = require('mongoose');
const Room = require('../models/Room');
const Bed = require('../models/Bed');
const Student = require('../models/Student');
const Allocation = require('../models/Allocation');
const BookingRequest = require('../models/BookingRequest');
const ApiError = require('../utils/ApiError');
const { supportsTransactions } = require('../config/db');

/**
 * Atomically allocates an AVAILABLE bed to a student.
 * Uses MongoDB ACID transaction when supported by a replica set,
 * and atomic conditional update + compensating rollback on standalone MongoDB.
 */
const allocateBed = async ({
  studentId,
  customerId = null,
  roomId,
  bedId,
  bookingRequestId = null,
  startDate = new Date(),
  monthlyRent,
  securityDeposit = 0,
  adminUserId = null,
}) => {
  const useTx = await supportsTransactions();
  let session = null;

  const execute = async (txSession) => {
    const opts = txSession ? { session: txSession } : {};

    const [room, student] = await Promise.all([
      Room.findById(roomId, null, opts),
      Student.findById(studentId, null, opts),
    ]);

    if (!room) throw ApiError.notFound('Selected room not found');
    if (!room.isActive) throw ApiError.badRequest('Selected room is currently inactive');
    if (room.isUnderMaintenance) throw ApiError.badRequest('Selected room is under maintenance');

    if (!student) throw ApiError.notFound('Student record not found');
    if (!student.isActive) throw ApiError.badRequest('Student profile is inactive');

    const existingStudentAlloc = await Allocation.findOne(
      { studentId: student._id, status: 'ACTIVE' },
      null,
      opts
    );
    if (existingStudentAlloc) {
      throw ApiError.conflict('This student already has an active bed allocation');
    }

    // Atomically lock bed only if it belongs to the room and is AVAILABLE
    const updatedBed = await Bed.findOneAndUpdate(
      { _id: bedId, roomId: room._id, status: 'AVAILABLE' },
      { $set: { status: 'OCCUPIED' } },
      { new: true, ...opts }
    );

    if (!updatedBed) {
      const bedCheck = await Bed.findById(bedId, null, opts);
      if (!bedCheck) throw ApiError.notFound('Selected bed not found');
      if (String(bedCheck.roomId) !== String(room._id)) {
        throw ApiError.badRequest('Selected bed does not belong to the chosen room');
      }
      throw ApiError.conflict(`Bed ${bedCheck.bedLabel} is not available (current status: ${bedCheck.status})`);
    }

    try {
      const [allocation] = await Allocation.create(
        [
          {
            studentId: student._id,
            customerId: customerId || student.userId || null,
            roomId: room._id,
            bedId: updatedBed._id,
            bookingRequestId: bookingRequestId || null,
            startDate,
            monthlyRent: monthlyRent !== undefined ? Number(monthlyRent) : room.rentPerBed,
            securityDeposit: Number(securityDeposit) || 0,
            status: 'ACTIVE',
          },
        ],
        opts
      );

      if (bookingRequestId) {
        await BookingRequest.findByIdAndUpdate(
          bookingRequestId,
          {
            $set: {
              status: 'APPROVED',
              reviewedBy: adminUserId,
              reviewedAt: new Date(),
            },
          },
          opts
        );
      }

      return allocation;
    } catch (err) {
      // Compensating rollback when running without multi-document transactions
      if (!txSession) {
        await Bed.findByIdAndUpdate(updatedBed._id, { $set: { status: 'AVAILABLE' } }).catch(() => {});
      }
      throw err;
    }
  };

  if (useTx) {
    session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await execute(session);
      });
      return result;
    } finally {
      await session.endSession();
    }
  }

  return execute(null);
};

/**
 * Vacates an active allocation and marks the bed AVAILABLE (unless room is under maintenance).
 */
const vacateAllocation = async (allocationId, endDate = new Date()) => {
  const allocation = await Allocation.findOneAndUpdate(
    { _id: allocationId, status: 'ACTIVE' },
    { $set: { status: 'VACATED', endDate } },
    { new: true }
  );

  if (!allocation) {
    const existing = await Allocation.findById(allocationId);
    if (!existing) throw ApiError.notFound('Allocation record not found');
    throw ApiError.badRequest('Allocation has already been vacated');
  }

  const room = await Room.findById(allocation.roomId);
  const nextBedStatus = room && room.isUnderMaintenance ? 'MAINTENANCE' : 'AVAILABLE';

  await Bed.findByIdAndUpdate(allocation.bedId, {
    $set: { status: nextBedStatus },
  });

  return allocation;
};

module.exports = {
  allocateBed,
  vacateAllocation,
};
