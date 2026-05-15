const mongoose = require('mongoose');

// ============================================================
// BLOOD REQUEST SCHEMA
// Hospitals request blood; admins approve or reject
// ============================================================
const bloodRequestSchema = new mongoose.Schema(
  {
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    unitsRequired: {
      type: Number,
      required: [true, 'Units required is required'],
      min: [1, 'At least 1 unit must be requested'],
    },
    priority: {
      type: String,
      enum: ['normal', 'urgent', 'emergency'],
      default: 'normal',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    patientName: {
      type: String,
      default: '',
    },
    patientAge: {
      type: Number,
      default: null,
    },
    reason: {
      type: String,
      default: '',
    },
    requiredDate: {
      type: Date,
      default: null,
    },
    // Admin decision details
    adminNote: {
      type: String,
      default: '',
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
  },
  {
    timestamps: true,
  }
);

// Index for quick status-based queries
bloodRequestSchema.index({ status: 1, createdAt: -1 });
bloodRequestSchema.index({ hospitalId: 1, status: 1 });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
