const express = require('express');
const router = express.Router();
const {
  getInventory,
  upsertInventory,
  setThreshold,
  getLowStockAlerts,
} = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Both admin and hospital can view inventory
router.get('/', authorize('admin', 'hospital'), getInventory);
router.get('/alerts', authorize('admin'), getLowStockAlerts);

// Admin only: modify inventory
router.post('/', authorize('admin'), upsertInventory);
router.put('/:bloodGroup/threshold', authorize('admin'), setThreshold);

module.exports = router;
