const User = require('../models/User');
const Donor = require('../models/Donor');
const Hospital = require('../models/Hospital');
const BloodInventory = require('../models/BloodInventory');
const BloodRequest = require('../models/BloodRequest');

// ============================================================
// @desc    Get admin dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Admin
// ============================================================
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalDonors,
      totalHospitals,
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      inventory,
      recentRequests,
      recentDonors,
    ] = await Promise.all([
      Donor.countDocuments(),
      Hospital.countDocuments(),
      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({ status: 'pending' }),
      BloodRequest.countDocuments({ status: 'approved' }),
      BloodRequest.countDocuments({ status: 'rejected' }),
      BloodInventory.find().sort({ bloodGroup: 1 }),
      BloodRequest.find()
        .populate('hospitalId', 'hospitalName city')
        .sort({ createdAt: -1 })
        .limit(5),
      Donor.find()
        .populate('userId', 'name email createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const totalBloodUnits = inventory.reduce((acc, i) => acc + i.units, 0);
    const lowStockGroups = inventory.filter((i) => i.units <= i.minThreshold);

    // Blood group distribution for charts
    const bloodGroupStats = inventory.map((i) => ({
      bloodGroup: i.bloodGroup,
      units: i.units,
      isLow: i.units <= i.minThreshold,
    }));

    // Monthly request trends (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrends = await BloodRequest.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          emergency: { $sum: { $cond: [{ $eq: ['$priority', 'emergency'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalDonors,
        totalHospitals,
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        totalBloodUnits,
        lowStockCount: lowStockGroups.length,
      },
      bloodGroupStats,
      monthlyTrends,
      recentRequests,
      recentDonors,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get all hospitals (Admin)
// @route   GET /api/dashboard/hospitals
// @access  Admin
// ============================================================
const getAllHospitals = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query = {};
    if (search) {
      query.$or = [
        { hospitalName: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Hospital.countDocuments(query);
    const hospitals = await Hospital.find(query)
      .populate('userId', 'name email createdAt isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: hospitals.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      hospitals,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Delete hospital (Admin)
// @route   DELETE /api/dashboard/hospitals/:id
// @access  Admin
// ============================================================
const deleteHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found.' });

    await User.findByIdAndDelete(hospital.userId);
    await hospital.deleteOne();

    res.status(200).json({ success: true, message: 'Hospital deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Toggle user active/inactive
// @route   PUT /api/dashboard/users/:id/toggle
// @access  Admin
// ============================================================
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}.`,
      isActive: user.isActive,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getAllHospitals, deleteHospital, toggleUserStatus };
