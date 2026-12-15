const crypto = require('crypto');
const ServiceRequest = require('../models/ServiceRequest');
const Vehicle = require('../models/Vehicle');
const MechanicProfile = require('../models/MechanicProfile');
const Counter = require('../models/Counter');

const BASE_RATE_CARD = {
  'Flat Tyre / Puncture': { '2-Wheeler': 249, '4-Wheeler': 449, EV: 499, eta: '15–20 mins' },
  'Battery Jumpstart': { '2-Wheeler': 299, '4-Wheeler': 599, EV: 699, eta: '20–25 mins' },
  'Engine / Overheating': { '2-Wheeler': 399, '4-Wheeler': 799, EV: 899, eta: '25–35 mins' },
  'Flatbed Towing': { '2-Wheeler': 699, '4-Wheeler': 1499, EV: 1699, eta: '30–45 mins' },
  'Key Lockout': { '2-Wheeler': 299, '4-Wheeler': 649, EV: 699, eta: '20–30 mins' },
  'EV Mobile Charge': { '2-Wheeler': 349, '4-Wheeler': 849, EV: 849, eta: '25–40 mins' }
};

const getRateCard = (req, res) => res.json(BASE_RATE_CARD);

const populateRequest = (query) =>
  query
    .populate('customer', 'name email phone')
    .populate('vehicle', 'plateNumber vehicleType makeModel fuelType')
    .populate({ path: 'mechanic', populate: { path: 'user', select: 'name phone email avatarColor' } });

const createRequest = async (req, res, next) => {
  try {
    const { vehicleId, issueCategory, urgency = 'Highway SOS', locationText, landmark, coordinates, notes } = req.body;
    const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: req.user._id });
    if (!vehicle) return res.status(404).json({ message: 'Please select a valid vehicle from your garage.' });

    const rateInfo = BASE_RATE_CARD[issueCategory];
    if (!rateInfo) return res.status(400).json({ message: 'Invalid breakdown issue category.' });

    const baseFare = (rateInfo[vehicle.vehicleType] || 499) + (urgency === 'Highway SOS' ? 100 : 0);
    const ticketCode = await Counter.getNextTicketCode();
    const startOtp = String(crypto.randomInt(1000, 10000));

    const created = await ServiceRequest.create({
      ticketCode,
      customer: req.user._id,
      vehicle: vehicle._id,
      issueCategory,
      urgency,
      locationText,
      landmark: landmark || '',
      coordinates: { lat: coordinates?.lat ?? null, lng: coordinates?.lng ?? null },
      notes: notes || '',
      startOtp,
      estimatedBaseFare: baseFare,
      invoiceItems: [{ label: `${issueCategory} (${vehicle.vehicleType}) — ${urgency}`, category: 'Dispatch Fee', amount: baseFare }],
      totalAmount: baseFare,
      timeline: [{ stage: 'Requested', note: `Live SOS raised for ${vehicle.plateNumber} (${vehicle.makeModel}).` }]
    });

    const populated = await populateRequest(ServiceRequest.findById(created._id));
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

const listRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
      if (status && status !== 'ALL') filter.status = status;
    } else if (req.user.role === 'mechanic') {
      const mech = await MechanicProfile.findOne({ user: req.user._id });
      if (!mech) return res.json([]);
      if (status === 'OPEN_QUEUE') filter = { status: 'Requested', mechanic: null };
      else if (status && status !== 'ALL') filter = { mechanic: mech._id, status };
      else filter = { $or: [{ status: 'Requested', mechanic: null }, { mechanic: mech._id }] };
    } else if (status && status !== 'ALL') {
      filter.status = status;
    }

    const requests = await populateRequest(ServiceRequest.find(filter)).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    next(err);
  }
};

const claimRequest = async (req, res, next) => {
  try {
    const mech = await MechanicProfile.findOne({ user: req.user._id });
    if (!mech) return res.status(404).json({ message: 'Mechanic profile not found.' });
    if (!mech.isVerified) return res.status(403).json({ message: 'Workshop must be verified by Ops Admin first.' });
    if (!mech.isOnline) return res.status(400).json({ message: 'Switch status to On Duty before claiming SOS.' });

    const claimed = await ServiceRequest.findOneAndUpdate(
      { _id: req.params.id, status: 'Requested', mechanic: null },
      {
        mechanic: mech._id,
        status: 'Assigned',
        $push: { timeline: { stage: 'Assigned', note: `Dispatched to ${mech.workshopName} (${req.user.name}).` } }
      },
      { new: true }
    );
    if (!claimed) return res.status(409).json({ message: 'Already claimed by another mechanic.' });

    const populated = await populateRequest(ServiceRequest.findById(claimed._id));
    res.json(populated);
  } catch (err) {
    next(err);
  }
};

const updateRequestStage = async (req, res, next) => {
  try {
    const { status, otp, note } = req.body;
    const doc = await ServiceRequest.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Service request not found.' });

    if (status === 'In Progress' && !doc.otpVerified) {
      if (String(otp || '').trim() !== doc.startOtp) {
        return res.status(400).json({ message: 'Invalid 4-digit customer arrival OTP.' });
      }
      doc.otpVerified = true;
    }

    doc.status = status;
    doc.timeline.push({ stage: status, note: note || `Status updated to ${status}.` });
    await doc.save();

    if (status === 'Completed' && doc.mechanic) {
      await MechanicProfile.findByIdAndUpdate(doc.mechanic, {
        $inc: { jobsCompleted: 1, totalEarnings: doc.totalAmount }
      });
    }

    const populated = await populateRequest(ServiceRequest.findById(doc._id));
    res.json(populated);
  } catch (err) {
    next(err);
  }
};

const addInvoiceItem = async (req, res, next) => {
  try {
    const { label, category = 'Spare Part', amount } = req.body;
    if (!label || amount === undefined) return res.status(400).json({ message: 'Item and amount required.' });
    const doc = await ServiceRequest.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Service request not found.' });

    doc.invoiceItems.push({ label, category, amount: Number(amount) });
    doc.totalAmount = doc.invoiceItems.reduce((acc, item) => acc + item.amount, 0);
    await doc.save();

    const populated = await populateRequest(ServiceRequest.findById(doc._id));
    res.json(populated);
  } catch (err) {
    next(err);
  }
};

const payAndRateRequest = async (req, res, next) => {
  try {
    const { rating, reviewNote } = req.body;
    const doc = await ServiceRequest.findOne({ _id: req.params.id, customer: req.user._id });
    if (!doc) return res.status(404).json({ message: 'Service request not found.' });

    doc.paymentStatus = 'Paid';
    if (rating) {
      const stars = Math.min(5, Math.max(1, Number(rating)));
      doc.rating = stars;
      doc.reviewNote = reviewNote || '';
      if (doc.mechanic) {
        const mech = await MechanicProfile.findById(doc.mechanic);
        if (mech) {
          const totalScore = mech.ratingAvg * mech.ratingCount + stars;
          mech.ratingCount += 1;
          mech.ratingAvg = Number((totalScore / mech.ratingCount).toFixed(2));
          await mech.save();
        }
      }
    }
    doc.timeline.push({ stage: 'Paid & Rated', note: `Settled ₹${doc.totalAmount}` });
    await doc.save();

    const populated = await populateRequest(ServiceRequest.findById(doc._id));
    res.json(populated);
  } catch (err) {
    next(err);
  }
};

module.exports = { getRateCard, createRequest, listRequests, claimRequest, updateRequestStage, addInvoiceItem, payAndRateRequest };
