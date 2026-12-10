const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room reference is required'],
    },
    bedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bed',
      required: [true, 'Bed reference is required'],
    },
    bookingRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BookingRequest',
      default: null,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null,
    },
    monthlyRent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: [0, 'Monthly rent cannot be negative'],
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: [0, 'Security deposit cannot be negative'],
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'VACATED'],
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
  }
);

// Enforces at database level that a single bed can only have one ACTIVE allocation at a time
allocationSchema.index(
  { bedId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'ACTIVE' },
  }
);
allocationSchema.index({ studentId: 1, status: 1 });
allocationSchema.index({ roomId: 1, status: 1 });
allocationSchema.index({ customerId: 1, status: 1 });

module.exports = mongoose.model('Allocation', allocationSchema);
