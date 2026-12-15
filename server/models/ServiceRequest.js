const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    category: { type: String, enum: ['Dispatch Fee', 'Spare Part', 'Labor', 'Towing'], default: 'Spare Part' },
    amount: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now }
  },
  { _id: false }
);

const serviceRequestSchema = new mongoose.Schema(
  {
    ticketCode: { type: String, required: true, unique: true, uppercase: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    mechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'MechanicProfile', default: null },
    issueCategory: {
      type: String,
      enum: [
        'Flat Tyre / Puncture',
        'Battery Jumpstart',
        'Engine / Overheating',
        'Flatbed Towing',
        'Key Lockout',
        'EV Mobile Charge'
      ],
      required: true
    },
    urgency: { type: String, enum: ['Highway SOS', 'Standard'], default: 'Highway SOS' },
    locationText: { type: String, required: true, trim: true },
    landmark: { type: String, default: '' },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    },
    notes: { type: String, default: '', maxlength: 500 },
    status: {
      type: String,
      enum: ['Requested', 'Assigned', 'En Route', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Requested'
    },
    startOtp: { type: String, required: true },
    otpVerified: { type: Boolean, default: false },
    estimatedBaseFare: { type: Number, required: true },
    invoiceItems: [invoiceItemSchema],
    totalAmount: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    rating: { type: Number, min: 1, max: 5 },
    reviewNote: { type: String, default: '' },
    timeline: [timelineSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
