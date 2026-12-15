const express = require('express');
const { getOpsAnalytics } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', protect, getOpsAnalytics);

module.exports = router;
