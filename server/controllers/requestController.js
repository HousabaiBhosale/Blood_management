const BloodRequest = require('../models/BloodRequest');
const BloodInventory = require('../models/BloodInventory');
const Hospital = require('../models/Hospital');

// ============================================================
// @desc    Create blood request (Hospital)
// @route   POST /api/requests
// @access  Hospital
// ============================================================
const createRequest = async (req, res, next) => {
  try {
    const hospital = await Hospital.findOne({ userId: req.user._id });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital profile not found.' });
    }

    const { bloodGroup, unitsRequired, priority, patientName, patientAge, reason, requiredDate } = req.body;

    const request = await BloodRequest.create({
      hospitalId: hospital._id,
      requestedBy: req.user._id,
      bloodGroup,
      unitsRequired,
      priority: priority || 'normal',
      patientName,
      patientAge,
      reason,
      requiredDate,
    });

    res.status(201).json({ success: true, message: 'Blood request submitted.', request });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get all requests (Admin sees all; Hospital sees own)
// @route   GET /api/requests
// @access  Admin | Hospital
// ============================================================
const getAllRequests = async (req, res, next) => {
  try {
    const { status, bloodGroup, priority, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (priority) query.priority = priority;

    // Hospital sees only their own requests
    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ userId: req.user._id });
      if (hospital) query.hospitalId = hospital._id;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await BloodRequest.countDocuments(query);
    const requests = await BloodRequest.find(query)
      .populate('hospitalId', 'hospitalName city phone')
      .populate('requestedBy', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: requests.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get single request
// @route   GET /api/requests/:id
// @access  Admin | Hospital (own)
// ============================================================
const getRequestById = async (req, res, next) => {
  try {
    const request = await BloodRequest.findById(req.params.id)
      .populate('hospitalId', 'hospitalName city phone')
      .populate('requestedBy', 'name email')
      .populate('reviewedBy', 'name');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    res.status(200).json({ success: true, request });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Approve blood request (Admin)
// @route   PUT /api/requests/:id/approve
// @access  Admin
// ============================================================
const approveRequest = async (req, res, next) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Request is not pending.' });
    }

    // Check inventory availability
    const inventory = await BloodInventory.findOne({ bloodGroup: request.bloodGroup });
    if (!inventory || inventory.units < request.unitsRequired) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock of ${request.bloodGroup}. Available: ${inventory?.units || 0} units.`,
      });
    }

    // Deduct units from inventory
    inventory.units -= request.unitsRequired;
    inventory.history.push({
      action: 'removed',
      units: request.unitsRequired,
      reason: `Approved for blood request #${request._id}`,
      performedBy: req.user._id,
    });
    await inventory.save();

    // Update request
    request.status = 'approved';
    request.adminNote = req.body.adminNote || '';
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    await request.save();

    res.status(200).json({ success: true, message: 'Request approved and inventory updated.', request });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Reject blood request (Admin)
// @route   PUT /api/requests/:id/reject
// @access  Admin
// ============================================================
const rejectRequest = async (req, res, next) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Request is not pending.' });
    }

    request.status = 'rejected';
    request.adminNote = req.body.adminNote || 'Request rejected by admin.';
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    await request.save();

    res.status(200).json({ success: true, message: 'Request rejected.', request });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Delete a request
// @route   DELETE /api/requests/:id
// @access  Admin
// ============================================================
const deleteRequest = async (req, res, next) => {
  try {
    const request = await BloodRequest.findByIdAndDelete(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    res.status(200).json({ success: true, message: 'Request deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRequest, getAllRequests, getRequestById, approveRequest, rejectRequest, deleteRequest };
