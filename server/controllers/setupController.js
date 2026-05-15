const User = require('../models/User');
const BloodInventory = require('../models/BloodInventory');
const jwt = require('jsonwebtoken');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// ============================================================
// @desc    Check if any admin exists (first-run detection)
// @route   GET /api/setup/status
// @access  Public
// ============================================================
const getSetupStatus = async (req, res, next) => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    const inventoryExists = await BloodInventory.findOne();

    res.status(200).json({
      success: true,
      needsSetup: !adminExists,
      hasInventory: !!inventoryExists,
      adminExists: !!adminExists,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Create first admin account (only if no admin exists)
// @route   POST /api/setup/admin
// @access  Public (one-time only)
// ============================================================
const createFirstAdmin = async (req, res, next) => {
  try {
    // Block if admin already exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) {
      return res.status(400).json({
        success: false,
        message: 'Admin account already exists. Please login.',
      });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    // Create admin (password hashed by pre-save hook)
    const admin = await User.create({ name, email, password, role: 'admin' });

    // Initialize blood inventory with 0 units for all blood groups
    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    for (const bg of bloodGroups) {
      const exists = await BloodInventory.findOne({ bloodGroup: bg });
      if (!exists) {
        await BloodInventory.create({
          bloodGroup: bg,
          units: 0,
          updatedBy: admin._id,
          history: [{ action: 'added', units: 0, reason: 'Initial setup', performedBy: admin._id }],
        });
      }
    }

    const token = generateToken(admin._id);

    res.status(201).json({
      success: true,
      message: '🎉 Admin account created! Blood Bank Pro is ready.',
      token,
      user: { _id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSetupStatus, createFirstAdmin };
