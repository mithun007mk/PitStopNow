const MechanicProfile = require('../models/MechanicProfile');

const getMechanics = async (req, res, next) => {
  try {
    const mechanics = await MechanicProfile.find()
      .populate('user', 'name email phone avatarColor')
      .sort({ isVerified: -1, ratingAvg: -1 });
    res.json(mechanics);
  } catch (err) {
    next(err);
  }
};

const getMyMechanicProfile = async (req, res, next) => {
  try {
    const profile = await MechanicProfile.findOne({ user: req.user._id }).populate('user', 'name email phone');
    if (!profile) return res.status(404).json({ message: 'Mechanic profile not found.' });
    res.json(profile);
  } catch (err) {
    next(err);
  }
};

const updateMyMechanicProfile = async (req, res, next) => {
  try {
    const allowed = ['workshopName', 'zone', 'phone', 'specialties', 'vehicleTypesSupported', 'isOnline'];
    const updates = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }

    const profile = await MechanicProfile.findOneAndUpdate(
      { user: req.user._id },
      updates,
      { new: true, runValidators: true }
    ).populate('user', 'name email phone');

    res.json(profile);
  } catch (err) {
    next(err);
  }
};

const verifyMechanic = async (req, res, next) => {
  try {
    const profile = await MechanicProfile.findByIdAndUpdate(
      req.params.id,
      { isVerified: Boolean(req.body.isVerified) },
      { new: true }
    ).populate('user', 'name email phone');
    if (!profile) return res.status(404).json({ message: 'Mechanic not found.' });
    res.json(profile);
  } catch (err) {
    next(err);
  }
};

module.exports = { getMechanics, getMyMechanicProfile, updateMyMechanicProfile, verifyMechanic };
