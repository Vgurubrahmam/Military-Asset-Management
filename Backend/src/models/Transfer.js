const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema(
  {
    assetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: [true, 'Please specify the asset'],
    },
    assetName: {
      type: String,
      required: true,
    },
    fromBase: {
      type: String,
      required: [true, 'Please specify the source base'],
    },
    toBase: {
      type: String,
      required: [true, 'Please specify the destination base'],
    },
    quantity: {
      type: Number,
      required: [true, 'Please specify quantity to transfer'],
      min: [1, 'Quantity must be at least 1'],
    },
    transferDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Pending', 'InTransit', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    reason: {
      type: String,
      enum: ['Redistribution', 'Maintenance', 'Resupply', 'Other'],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    initiatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvalDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Index for faster queries
transferSchema.index({ fromBase: 1, toBase: 1 });
transferSchema.index({ assetId: 1 });
transferSchema.index({ status: 1 });

module.exports = mongoose.model('Transfer', transferSchema);
