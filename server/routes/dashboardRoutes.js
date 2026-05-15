const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllHospitals,
  deleteHospital,
  toggleUserStatus,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/stats', authorize('admin'), getDashboardStats);
router.get('/hospitals', authorize('admin'), getAllHospitals);
router.delete('/hospitals/:id', authorize('admin'), deleteHospital);
router.put('/users/:id/toggle', authorize('admin'), toggleUserStatus);

module.exports = router;
