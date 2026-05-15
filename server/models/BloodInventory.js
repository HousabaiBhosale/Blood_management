const mongoose = require('mongoose');

// ============================================================
// BLOOD INVENTORY SCHEMA
// Tracks available blood units per blood group
// ============================================================
const bloodInventorySchema = new mongoose.Schema(
  {
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      unique: true,
    },
    units: {
      type: Number,
      required: true,
      min: [0, 'Units cannot be negative'],
      default: 0,
    },
    // Threshold for low stock alert
    minThreshold: {
      type: Number,
      default: 10,
    },
    // Last time stock was physically verified
    lastVerifiedAt: {
      type: Date,
      default: Date.now,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // Track history of stock additions/removals
    history: [
      {
        action: {
          type: String,
          enum: ['added', 'removed', 'adjusted'],
          required: true,
        },
        units: { type: Number, required: true },
        reason: { type: String, default: '' },
        performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Virtual: Is stock critically low?
bloodInventorySchema.virtual('isLow').get(function () {
  return this.units <= this.minThreshold;
});

module.exports = mongoose.model('BloodInventory', bloodInventorySchema);
