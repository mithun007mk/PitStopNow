const express = require('express');
const { getMyVehicles, addVehicle, deleteVehicle } = require('../controllers/vehicle.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', protect, authorize('customer'), getMyVehicles);
router.post('/', protect, authorize('customer'), addVehicle);
router.delete('/:id', protect, authorize('customer'), deleteVehicle);

module.exports = router;
