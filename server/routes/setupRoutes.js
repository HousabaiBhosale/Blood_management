const express = require('express');
const router = express.Router();
const { getSetupStatus, createFirstAdmin } = require('../controllers/setupController');

// GET /api/setup/status — check if first-run setup is needed
router.get('/status', getSetupStatus);

// POST /api/setup/admin — create first admin (blocked if admin exists)
router.post('/admin', createFirstAdmin);

module.exports = router;
