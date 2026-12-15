const express = require('express');
const { getBootstrapStatus, register, login, getMe } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();
router.get('/bootstrap-status', getBootstrapStatus);
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
