const ServiceRequest = require('../models/ServiceRequest');
const MechanicProfile = require('../models/MechanicProfile');
const Vehicle = require('../models/Vehicle');

const getOpsAnalytics = async (req, res, next) => {
  try {
    const [totalTickets, activeSos, completedTickets, verifiedMechanics, registeredVehicles] =
      await Promise.all([
        ServiceRequest.countDocuments(),
        ServiceRequest.countDocuments({ status: { $in: ['Requested', 'Assigned', 'En Route', 'In Progress'] } }),
        ServiceRequest.countDocuments({ status: 'Completed' }),
        MechanicProfile.countDocuments({ isVerified: true }),
        Vehicle.countDocuments()
      ]);

    const revAgg = await ServiceRequest.aggregate([
      { $match: { status: 'Completed' } },
      {
        $group: {
          _id: null,
          grossRevenue: { $sum: '$totalAmount' },
          avgTicketValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    const byIssue = await ServiceRequest.aggregate([
      {
        $group: {
          _id: '$issueCategory',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const byVehicleType = await ServiceRequest.aggregate([
      {
        $lookup: {
          from: 'vehicles',
          localField: 'vehicle',
          foreignField: '_id',
          as: 'veh'
        }
      },
      { $unwind: '$veh' },
      {
        $group: {
          _id: '$veh.vehicleType',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const topMechanics = await MechanicProfile.find({ isVerified: true })
      .populate('user', 'name')
      .sort({ jobsCompleted: -1, ratingAvg: -1 })
      .limit(5);

    const rev = revAgg[0] || { grossRevenue: 0, avgTicketValue: 0 };

    res.json({
      overview: {
        totalTickets,
        activeSos,
        completedTickets,
        verifiedMechanics,
        registeredVehicles,
        grossRevenue: Math.round(rev.grossRevenue || 0),
        avgTicketValue: Math.round(rev.avgTicketValue || 0)
      },
      byIssue,
      byVehicleType,
      topMechanics
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getOpsAnalytics };
