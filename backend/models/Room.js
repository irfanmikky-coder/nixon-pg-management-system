const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
      maxlength: [20, 'Room number cannot exceed 20 characters'],
    },
    floorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Floor',
      required: [true, 'Floor reference is required'],
    },
    sharingType: {
      type: Number,
      required: [true, 'Sharing type is required'],
      enum: {
        values: [2, 3, 4, 5],
        message: 'Sharing type must be 2, 3, 4, or 5',
      },
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [10, 'Capacity cannot exceed 10'],
      validate: {
        validator(val) {
          return val === this.sharingType;
        },
        message: 'Room capacity must match the configured sharing type',
      },
    },
    airConditioning: {
      type: String,
      required: [true, 'Air conditioning type is required'],
      enum: {
        values: ['AC', 'NON_AC'],
        message: 'Air conditioning must be AC or NON_AC',
      },
    },
    rentPerBed: {
      type: Number,
      required: [true, 'Monthly rent per bed is required'],
      min: [0, 'Rent per bed cannot be negative'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isUnderMaintenance: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ floorId: 1, isActive: 1 });
roomSchema.index({ sharingType: 1, airConditioning: 1, rentPerBed: 1 });

module.exports = mongoose.model('Room', roomSchema);
