const mongoose = require('mongoose');

const mechanicProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    workshopName: { type: String, required: true, trim: true },
    zone: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    specialties: {
      type: [String],
      default: ['Flat Tyre / Puncture', 'Battery Jumpstart', 'Engine / Overheating']
    },
    vehicleTypesSupported: {
      type: [String],
      default: ['2-Wheeler', '4-Wheeler', 'EV']
    },
    isOnline: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    jobsCompleted: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('MechanicProfile', mechanicProfileSchema);
