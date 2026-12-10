const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: [true, 'Expense category is required'],
      enum: ['ELECTRICITY', 'WATER', 'INTERNET', 'FOOD', 'CLEANING', 'REPAIRS', 'OTHER'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [400, 'Description cannot exceed 400 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    expenseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      enum: ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'],
      default: 'CASH',
    },
    receipt: {
      fileName: { type: String, trim: true, default: '' },
      filePath: { type: String, trim: true, default: '' },
      mimeType: { type: String, trim: true, default: '' },
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recorded by Admin reference is required'],
    },
    isVoided: {
      type: Boolean,
      default: false,
    },
    voidReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Void reason cannot exceed 300 characters'],
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({ expenseDate: -1, category: 1 });
expenseSchema.index({ isVoided: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
