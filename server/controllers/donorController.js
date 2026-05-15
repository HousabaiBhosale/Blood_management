const Donor = require('../models/Donor');
const User = require('../models/User');
const BloodInventory = require('../models/BloodInventory');

// ============================================================
// @desc    Get all donors (with search and filter)
// @route   GET /api/donors
// @access  Admin
// ============================================================
const getAllDonors = async (req, res, next) => {
  try {
    const { bloodGroup, city, search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (city) query.city = { $regex: city, $options: 'i' };

    let donorsQuery = Donor.find(query)
      .populate('userId', 'name email isActive createdAt')
      .sort({ createdAt: -1 });

    // If search term, filter by name/email from populated user
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Donor.countDocuments(query);
    const donors = await donorsQuery.skip(skip).limit(Number(limit));

    // Apply search filter on populated data
    let result = donors;
    if (search) {
      const s = search.toLowerCase();
      result = donors.filter(
        (d) =>
          d.userId?.name?.toLowerCase().includes(s) ||
          d.userId?.email?.toLowerCase().includes(s) ||
          d.city?.toLowerCase().includes(s) ||
          d.bloodGroup?.toLowerCase().includes(s)
      );
    }

    res.status(200).json({
      success: true,
      count: result.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      donors: result,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get single donor profile
// @route   GET /api/donors/:id
// @access  Admin | Donor (own)
// ============================================================
const getDonorById = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id).populate('userId', 'name email createdAt');
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found.' });
    }
    res.status(200).json({ success: true, donor });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get logged-in donor's profile
// @route   GET /api/donors/me
// @access  Donor
// ============================================================
const getMyDonorProfile = async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ userId: req.user._id }).populate('userId', 'name email');
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor profile not found.' });
    }
    res.status(200).json({ success: true, donor });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Update donor profile
// @route   PUT /api/donors/:id
// @access  Admin | Donor (own)
// ============================================================
const updateDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found.' });
    }

    // Donors can only update their own profile
    if (req.user.role === 'donor' && donor.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const updatedDonor = await Donor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('userId', 'name email');

    res.status(200).json({ success: true, message: 'Profile updated.', donor: updatedDonor });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Add donation record to donor history + update inventory
// @route   POST /api/donors/:id/donate
// @access  Admin
// ============================================================
const recordDonation = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found.' });

    const { units = 1, hospital = '', notes = '', bloodGroup } = req.body;

    // Use provided bloodGroup or fall back to donor's registered blood group
    const donatedBloodGroup = bloodGroup || donor.bloodGroup;
    if (!donatedBloodGroup) {
      return res.status(400).json({ success: false, message: 'Blood group is required.' });
    }

    // ── 1. Save donation in donor history ──────────────────────
    donor.donationHistory.push({
      units: Number(units),
      hospital,
      notes,
      donationDate: new Date(),
    });
    donor.lastDonationDate = new Date();
    donor.totalDonations += 1;
    await donor.save();

    // ── 2. Add donated units to BloodInventory ─────────────────
    const inventory = await BloodInventory.findOne({ bloodGroup: donatedBloodGroup });
    if (inventory) {
      inventory.units += Number(units);
      inventory.history.push({
        action: 'added',
        units: Number(units),
        reason: `Donation recorded — donor: ${donor._id}, hospital: ${hospital || 'N/A'}`,
        performedBy: req.user?._id || null,
      });
      await inventory.save();
    } else {
      // Create inventory entry if it doesn't exist
      await BloodInventory.create({
        bloodGroup: donatedBloodGroup,
        units: Number(units),
        history: [{
          action: 'added',
          units: Number(units),
          reason: `First donation recorded — donor: ${donor._id}`,
          performedBy: req.user?._id || null,
        }],
      });
    }

    res.status(200).json({
      success: true,
      message: `Donation recorded. ${units} unit(s) of ${donatedBloodGroup} added to inventory.`,
      donor,
    });
  } catch (error) {
    next(error);
  }
};


// ============================================================
// @desc    Delete donor
// @route   DELETE /api/donors/:id
// @access  Admin
// ============================================================
const deleteDonor = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found.' });

    await User.findByIdAndDelete(donor.userId);
    await donor.deleteOne();

    res.status(200).json({ success: true, message: 'Donor deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllDonors, getDonorById, getMyDonorProfile, updateDonor, recordDonation, deleteDonor };
