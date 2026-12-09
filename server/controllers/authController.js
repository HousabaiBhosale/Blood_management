const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Donor = require('../models/Donor');
const Hospital = require('../models/Hospital');

// Helper: generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

// ============================================================
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
// ============================================================
const register = async (req, res, next) => {
  try {
    const { name, password, role, ...profileData } = req.body;

    // Normalize email — trim whitespace and convert to lowercase
    const email = (req.body.email || '').trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    // Case-insensitive duplicate check
    const existingUser = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'This email is already registered. Please use a different email or sign in.' });
    }

    // Create user — email stored lowercase by schema (password hashed by pre-save middleware)
    const user = await User.create({ name, email, password, role: role || 'donor' });

    try {
      // Create role-specific profile
      if (user.role === 'donor') {
        await Donor.create({
          userId: user._id,
          bloodGroup: profileData.bloodGroup,
          age: profileData.age,
          gender: profileData.gender,
          phone: profileData.phone,
          address: profileData.address || '',
          city: profileData.city || '',
        });
      } else if (user.role === 'hospital') {
        await Hospital.create({
          userId: user._id,
          hospitalName: profileData.hospitalName || name,
          registrationNo: profileData.registrationNo || `HOSP-${Date.now()}`,
          address: profileData.address || '',
          city: profileData.city || '',
          phone: profileData.phone || '',
        });
      }
    } catch (profileError) {
      // If profile creation fails, delete the user to prevent orphaned records and "already registered" on retry
      await User.findByIdAndDelete(user._id);
      throw profileError;
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
// ============================================================
const login = async (req, res, next) => {
  try {
    const { password, role: requestedRole } = req.body;
    const email = (req.body.email || '').trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    // Case-insensitive lookup
    const user = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'No account found with this email. Please register first.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect password. Please try again.' });
    }

    // Role validation — if frontend sends a role, make sure it matches
    if (requestedRole && user.role !== requestedRole) {
      const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);
      return res.status(401).json({
        success: false,
        message: `This account is a "${roleLabel}" account. Please select "${roleLabel}" role to login.`,
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
// ============================================================
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let profile = null;

    if (user.role === 'donor') {
      profile = await Donor.findOne({ userId: user._id });
    } else if (user.role === 'hospital') {
      profile = await Hospital.findOne({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Update user password
// @route   PUT /api/auth/password
// @access  Private
// ============================================================
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Update user profile (name + hospital fields)
// @route   PUT /api/auth/profile
// @access  Private
// ============================================================
const updateProfile = async (req, res, next) => {
  try {
    const { name, hospitalName, phone, city, address } = req.body;
    const user = await User.findById(req.user._id);

    if (name) { user.name = name; await user.save(); }

    // Update hospital profile fields if hospital role
    if (user.role === 'hospital') {
      await Hospital.findOneAndUpdate(
        { userId: user._id },
        { $set: { hospitalName, phone, city, address } },
        { new: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updatePassword, updateProfile };
