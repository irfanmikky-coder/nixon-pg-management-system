const mongoose = require('mongoose');

const floorSchema = new mongoose.Schema(
  {
    floorNumber: {
      type: Number,
      required: [true, 'Floor number is required'],
      unique: true,
      min: [1, 'Floor number must be at least 1'],
      max: [20, 'Floor number cannot exceed 20'],
    },
    floorName: {
      type: String,
      required: [true, 'Floor name is required'],
      trim: true,
      maxlength: [80, 'Floor name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Floor', floorSchema);
