const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    assetName: {
      type: String,
      required: [true, 'Please provide an asset name'],
      trim: true,
    },
    assetCode: {
      type: String,
      required: [true, 'Please provide an asset code'],
      uppercase: true,
    },
    type: {
      type: String,
      enum: ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'],
      required: [true, 'Please specify asset type'],
    },
    description: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Please provide quantity'],
      default: 0,
      min: [0, 'Quantity cannot be negative'],
    },
    base: {
      type: String,
      required: [true, 'Please specify the base location'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Available', 'InUse', 'Maintenance', 'Damaged'],
      default: 'Available',
    },
    unitPrice: {
      type: Number,
      default: 0,
      min: [0, 'Unit price cannot be negative'],
    },
    dateAdded: {
      type: Date,
      default: Date.now,
    },
    lastModified: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Compound unique: same assetCode can exist at different bases, but not twice at the same base
assetSchema.index({ assetCode: 1, base: 1 }, { unique: true });
assetSchema.index({ type: 1 });

module.exports = mongoose.model('Asset', assetSchema);
