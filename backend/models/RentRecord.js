const mongoose = require('mongoose');

const rentRecordSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    allocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Allocation',
      required: [true, 'Allocation reference is required'],
    },
    month: {
      type: Number,
      required: [true, 'Billing month is required'],
      min: [1, 'Month must be between 1 and 12'],
      max: [12, 'Month must be between 1 and 12'],
    },
    year: {
      type: Number,
      required: [true, 'Billing year is required'],
      min: [2020, 'Year must be 2020 or later'],
      max: [2100, 'Year cannot exceed 2100'],
    },
    amountDue: {
      type: Number,
      required: [true, 'Amount due is required'],
      min: [0, 'Amount due cannot be negative'],
    },
    amountPaid: {
      type: Number,
      default: 0,
      min: [0, 'Amount paid cannot be negative'],
    },
    balance: {
      type: Number,
      required: true,
      min: [0, 'Balance cannot be negative'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: ['PENDING', 'PARTIAL', 'PAID', 'OVERDUE'],
      default: 'PENDING',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Notes cannot exceed 300 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate monthly bills for the same allocation
rentRecordSchema.index({ allocationId: 1, month: 1, year: 1 }, { unique: true });
rentRecordSchema.index({ studentId: 1, year: -1, month: -1 });
rentRecordSchema.index({ status: 1, dueDate: 1 });

module.exports = mongoose.model('RentRecord', rentRecordSchema);
