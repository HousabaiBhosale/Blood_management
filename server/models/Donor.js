const mongoose = require('mongoose');

// ============================================================
// DONOR SCHEMA
// Stores full donor profile linked to a User account
// ============================================================
const donorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [18, 'Donor must be at least 18 years old'],
      max: [65, 'Donor cannot be older than 65'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number'],
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      default: '',
    },
    pincode: {
      type: String,
      default: '',
    },
    lastDonationDate: {
      type: Date,
      default: null,
    },
    isEligible: {
      type: Boolean,
      default: true,
    },
    medicalConditions: {
      type: String,
      default: '',
    },
    weight: {
      type: Number,
      default: null,
    },
    // Array of donation records
    donationHistory: [
      {
        donationDate: { type: Date, default: Date.now },
        units: { type: Number, default: 1 },
        hospital: { type: String, default: '' },
        notes: { type: String, default: '' },
      },
    ],
    totalDonations: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual: Check if 90-day gap has passed since last donation
donorSchema.virtual('canDonateNow').get(function () {
  if (!this.lastDonationDate) return true;
  const daysSinceLast = (Date.now() - this.lastDonationDate) / (1000 * 60 * 60 * 24);
  return daysSinceLast >= 90;
});

module.exports = mongoose.model('Donor', donorSchema);
