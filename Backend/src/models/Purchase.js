const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema(
  {
    assetName: {
      type: String,
      required: [true, 'Asset name is required'],
      trim: true,
    },
    assetType: {
      type: String,
      enum: ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'],
      required: [true, 'Asset type is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    totalCost: {
      type: Number,
    },
    vendor: {
      type: String,
      required: [true, 'Vendor name is required'],
      trim: true,
    },
    base: {
      type: String,
      required: [true, 'Base is required'],
      trim: true,
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Received', 'Cancelled'],
      default: 'Pending',
    },
    notes: {
      type: String,
      trim: true,
    },
    // Link to the asset record created/updated after receipt
    assetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
    },
    authorizedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-calculate totalCost before save
purchaseSchema.pre('save', function (next) {
  this.totalCost = this.quantity * this.unitPrice;
  next();
});

module.exports = mongoose.model('Purchase', purchaseSchema);
