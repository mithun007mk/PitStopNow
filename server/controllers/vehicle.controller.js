const Vehicle = require('../models/Vehicle');

const getMyVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    next(err);
  }
};

const addVehicle = async (req, res, next) => {
  try {
    const { plateNumber, vehicleType, makeModel, fuelType, year } = req.body;
    if (!plateNumber || !vehicleType || !makeModel) {
      return res.status(400).json({ message: 'Plate number, vehicle type, and model are required.' });
    }

    const vehicle = await Vehicle.create({
      owner: req.user._id,
      plateNumber,
      vehicleType,
      makeModel,
      fuelType: fuelType || (vehicleType === 'EV' ? 'Electric' : 'Petrol'),
      year: Number(year || 2023)
    });

    res.status(201).json(vehicle);
  } catch (err) {
    next(err);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const v = await Vehicle.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!v) return res.status(404).json({ message: 'Vehicle not found.' });
    res.json({ message: 'Vehicle removed from garage.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyVehicles, addVehicle, deleteVehicle };
