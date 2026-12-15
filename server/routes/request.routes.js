const express = require('express');
const {
  getRateCard,
  createRequest,
  listRequests,
  claimRequest,
  updateRequestStage,
  addInvoiceItem,
  payAndRateRequest
} = require('../controllers/request.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/rate-card', protect, getRateCard);
router.get('/', protect, listRequests);
router.post('/', protect, authorize('customer'), createRequest);
router.patch('/:id/claim', protect, authorize('mechanic'), claimRequest);
router.patch('/:id/stage', protect, authorize('mechanic', 'admin'), updateRequestStage);
router.post('/:id/invoice', protect, authorize('mechanic', 'admin'), addInvoiceItem);
router.post('/:id/pay-rate', protect, authorize('customer'), payAndRateRequest);

module.exports = router;
