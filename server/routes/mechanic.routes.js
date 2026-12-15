const express = require('express');
const {
  getMechanics,
  getMyMechanicProfile,
  updateMyMechanicProfile,
  verifyMechanic
} = require('../controllers/mechanic.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', protect, getMechanics);
router.get('/me', protect, authorize('mechanic'), getMyMechanicProfile);
router.put('/me', protect, authorize('mechanic'), updateMyMechanicProfile);
router.patch('/:id/verify', protect, authorize('admin'), verifyMechanic);

module.exports = router;
