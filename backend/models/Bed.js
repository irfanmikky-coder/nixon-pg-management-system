const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema(
  {
    bedNumber: {
      type: Number,
      required: [true, 'Bed number is required'],
      min: [1, 'Bed number must be at least 1'],
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room reference is required'],
    },
    bedLabel: {
      type: String,
      required: [true, 'Bed label is required'],
      trim: true,
      maxlength: [30, 'Bed label cannot exceed 30 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE'],
        message: 'Status must be AVAILABLE, RESERVED, OCCUPIED, or MAINTENANCE',
      },
      default: 'AVAILABLE',
    },
  },
  {
    timestamps: true,
  }
);

bedSchema.index({ roomId: 1, bedNumber: 1 }, { unique: true });
bedSchema.index({ roomId: 1, bedLabel: 1 }, { unique: true });
bedSchema.index({ roomId: 1, status: 1 });

module.exports = mongoose.model('Bed', bedSchema);
