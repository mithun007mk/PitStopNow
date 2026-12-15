const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const MechanicProfile = require('../models/MechanicProfile');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'pitstopnow_live_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

const getBootstrapStatus = async (req, res, next) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    res.json({ hasAdmin: adminCount > 0 });
  } catch (err) {
    next(err);
  }
};

const register = async (req, res, next) => {
  try {
    const {
      name, email, password, phone, role = 'customer', adminSetupKey,
      plateNumber, vehicleType, makeModel, workshopName, zone
    } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required.' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    let finalRole = 'customer';
    if (role === 'mechanic') {
      if (!workshopName || !zone) {
        return res.status(400).json({ message: 'Workshop name and zone are required.' });
      }
      finalRole = 'mechanic';
    } else if (role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      const expectedKey = process.env.ADMIN_SETUP_KEY || 'PITSTOP-ADMIN-2026';
      if (adminCount > 0 && adminSetupKey !== expectedKey) {
        return res.status(403).json({ message: 'Valid Admin Setup Key required.' });
      }
      finalRole = 'admin';
    }

    const palette = ['#EA580C', '#0F766E', '#1D4ED8', '#B91C1C', '#6D28D9'];
    const avatarColor = palette[name.trim().length % palette.length];

    const user = await User.create({ name, email, password, phone, role: finalRole, avatarColor });

    if (finalRole === 'mechanic') {
      await MechanicProfile.create({
        user: user._id,
        workshopName,
        zone,
        phone,
        isVerified: false,
        isOnline: true
      });
    } else if (finalRole === 'customer' && plateNumber && makeModel) {
      await Vehicle.create({
        owner: user._id,
        plateNumber,
        vehicleType: vehicleType || '4-Wheeler',
        makeModel
      });
    }

    res.status(201).json({
      token: generateToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatarColor: user.avatarColor }
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({
      token: generateToken(user._id),
      user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatarColor: user.avatarColor }
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    let mechanicProfile = null;
    if (req.user.role === 'mechanic') {
      mechanicProfile = await MechanicProfile.findOne({ user: req.user._id });
    }
    res.json({ user: req.user, mechanicProfile });
  } catch (err) {
    next(err);
  }
};

module.exports = { getBootstrapStatus, register, login, getMe };
