const BloodInventory = require('../models/BloodInventory');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// ============================================================
// @desc    Get full blood inventory
// @route   GET /api/inventory
// @access  Admin | Hospital
// ============================================================
const getInventory = async (req, res, next) => {
  try {
    const inventory = await BloodInventory.find().sort({ bloodGroup: 1 });

    // Return all 8 blood groups, even if not in DB (default 0)
    const full = BLOOD_GROUPS.map((bg) => {
      const found = inventory.find((i) => i.bloodGroup === bg);
      return found || { bloodGroup: bg, units: 0, minThreshold: 10, isLow: true };
    });

    const totalUnits = inventory.reduce((acc, i) => acc + i.units, 0);

    res.status(200).json({
      success: true,
      totalUnits,
      inventory: full,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Add or update blood stock
// @route   POST /api/inventory
// @access  Admin
// ============================================================
const upsertInventory = async (req, res, next) => {
  try {
    const { bloodGroup, units, action = 'added', reason = '' } = req.body;

    if (!BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({ success: false, message: 'Invalid blood group.' });
    }
    if (!units || units < 0) {
      return res.status(400).json({ success: false, message: 'Units must be a positive number.' });
    }

    let inventory = await BloodInventory.findOne({ bloodGroup });

    if (!inventory) {
      // Create new entry
      inventory = await BloodInventory.create({
        bloodGroup,
        units: action === 'removed' ? 0 : units,
        updatedBy: req.user._id,
        history: [{ action, units, reason, performedBy: req.user._id }],
      });
    } else {
      // Update existing stock
      if (action === 'added') {
        inventory.units += units;
      } else if (action === 'removed') {
        if (inventory.units < units) {
          return res.status(400).json({ success: false, message: 'Insufficient stock.' });
        }
        inventory.units -= units;
      } else {
        inventory.units = units; // 'adjusted'
      }
      inventory.updatedBy = req.user._id;
      inventory.lastVerifiedAt = new Date();
      inventory.history.push({ action, units, reason, performedBy: req.user._id });
      await inventory.save();
    }

    res.status(200).json({
      success: true,
      message: `Inventory ${action} successfully.`,
      inventory,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Set min threshold for blood group
// @route   PUT /api/inventory/:bloodGroup/threshold
// @access  Admin
// ============================================================
const setThreshold = async (req, res, next) => {
  try {
    const { minThreshold } = req.body;
    const inventory = await BloodInventory.findOneAndUpdate(
      { bloodGroup: req.params.bloodGroup },
      { minThreshold },
      { new: true, upsert: true }
    );
    res.status(200).json({ success: true, inventory });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// @desc    Get low stock alerts
// @route   GET /api/inventory/alerts
// @access  Admin
// ============================================================
const getLowStockAlerts = async (req, res, next) => {
  try {
    const inventory = await BloodInventory.find();
    const lowStock = inventory.filter((i) => i.units <= i.minThreshold);
    res.status(200).json({
      success: true,
      count: lowStock.length,
      alerts: lowStock,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getInventory, upsertInventory, setThreshold, getLowStockAlerts };
