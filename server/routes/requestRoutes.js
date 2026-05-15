const express = require('express');
const router = express.Router();
const {
  createRequest,
  getAllRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  deleteRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Hospital creates requests; admin sees all
router.post('/', authorize('hospital'), createRequest);
router.get('/', authorize('admin', 'hospital'), getAllRequests);
router.get('/:id', authorize('admin', 'hospital'), getRequestById);

// Admin only: approve/reject/delete
router.put('/:id/approve', authorize('admin'), approveRequest);
router.put('/:id/reject', authorize('admin'), rejectRequest);
router.delete('/:id', authorize('admin'), deleteRequest);

module.exports = router;
