const express = require('express');
const router = express.Router();
const {
  getAllDonors,
  getDonorById,
  getMyDonorProfile,
  updateDonor,
  recordDonation,
  deleteDonor,
} = require('../controllers/donorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(protect);

// Donor's own profile
router.get('/me', authorize('donor'), getMyDonorProfile);

// Admin routes
router.get('/', authorize('admin'), getAllDonors);
router.get('/:id', authorize('admin', 'donor'), getDonorById);
router.put('/:id', authorize('admin', 'donor'), updateDonor);
router.post('/:id/donate', authorize('admin'), recordDonation);
router.delete('/:id', authorize('admin'), deleteDonor);

module.exports = router;
