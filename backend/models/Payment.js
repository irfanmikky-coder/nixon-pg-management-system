const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    rentRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RentRecord',
      required: [true, 'Rent record reference is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [1, 'Payment amount must be at least 1'],
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'],
    },
    transactionReference: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Transaction reference cannot exceed 100 characters'],
    },
    paymentDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Notes cannot exceed 300 characters'],
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recorded by Admin reference is required'],
    },
    isManuallyRecorded: {
      type: Boolean,
      default: true,
    },
    receiptNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

paymentSchema.index({ rentRecordId: 1, paymentDate: -1 });
paymentSchema.index({ studentId: 1, paymentDate: -1 });

module.exports = mongoose.model('Payment', paymentSchema);
