const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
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
    base: {
      type: String,
      required: [true, 'Please specify the base'],
    },
    assignedTo: {
      type: String,
      required: [true, 'Please specify who the asset is assigned to'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Please specify quantity'],
      min: [1, 'Quantity must be at least 1'],
    },
    usageType: {
      type: String,
      enum: ['Assignment', 'Expenditure', 'Consumption'],
      required: [true, 'Please specify usage type'],
    },
    purpose: {
      type: String,
      trim: true,
      required: [true, 'Please specify the purpose'],
    },
    assignmentDate: {
      type: Date,
      default: Date.now,
    },
    returnDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Active', 'Returned', 'Expired', 'Lost'],
      default: 'Active',
    },
    notes: {
      type: String,
      trim: true,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Index for faster queries
assignmentSchema.index({ base: 1, assignedTo: 1 });
assignmentSchema.index({ assetId: 1 });
assignmentSchema.index({ status: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
