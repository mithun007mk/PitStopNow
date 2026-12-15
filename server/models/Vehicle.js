const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plateNumber: { type: String, required: true, uppercase: true, trim: true },
    vehicleType: {
      type: String,
      enum: ['2-Wheeler', '4-Wheeler', 'EV'],
      required: true
    },
    makeModel: { type: String, required: true, trim: true },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'CNG'],
      default: 'Petrol'
    },
    year: { type: Number, default: 2023 }
  },
  { timestamps: true }
);

vehicleSchema.index({ owner: 1, plateNumber: 1 }, { unique: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
