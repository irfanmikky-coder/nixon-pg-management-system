const mongoose = require('mongoose');

const bookingRequestSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer reference is required'],
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room reference is required'],
    },
    preferredBedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bed',
      default: null,
    },
    requestedSharingType: {
      type: Number,
      required: [true, 'Requested sharing type is required'],
      enum: [2, 3, 4, 5],
    },
    requestedACType: {
      type: String,
      required: [true, 'Requested AC type is required'],
      enum: ['AC', 'NON_AC'],
    },
    requestedMoveInDate: {
      type: Date,
      required: [true, 'Requested move-in date is required'],
    },
    message: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
      default: 'PENDING',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Rejection reason cannot exceed 300 characters'],
    },
  },
  {
    timestamps: true,
  }
);

bookingRequestSchema.index({ customerId: 1, status: 1, createdAt: -1 });
bookingRequestSchema.index({ roomId: 1, status: 1 });
bookingRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('BookingRequest', bookingRequestSchema);
