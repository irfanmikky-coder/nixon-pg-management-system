const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Maintenance title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      enum: ['PLUMBING', 'ELECTRICAL', 'AC_REPAIR', 'CARPENTRY', 'CLEANING', 'INTERNET', 'OTHER'],
      default: 'OTHER',
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'COMPLETED'],
      default: 'OPEN',
    },
    expenseAmount: {
      type: Number,
      default: 0,
      min: [0, 'Expense amount cannot be negative'],
    },
    reportedDate: {
      type: Date,
      default: Date.now,
    },
    completedDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

maintenanceSchema.index({ status: 1, priority: 1, reportedDate: -1 });
maintenanceSchema.index({ roomId: 1, status: 1 });

module.exports = mongoose.model('Maintenance', maintenanceSchema);
