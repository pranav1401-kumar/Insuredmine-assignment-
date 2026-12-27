const { User, Policy } = require('../models');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.search = async (req, res) => {
  const username = String(req.query.username || '').trim();
  if (!username) return res.status(400).json({ message: 'username is required' });

  const users = await User.find({ firstName: new RegExp(`^${escapeRegex(username)}$`, 'i') }).lean();
  if (!users.length) return res.status(404).json({ message: 'User not found' });

  const policies = await Policy.find({ userId: { $in: users.map((u) => u._id) } })
    .populate('userId', 'firstName email phoneNumber')
    .populate('categoryId', 'categoryName')
    .populate('carrierId', 'companyName')
    .lean();

  res.json({ count: policies.length, policies });
};

exports.aggregateByUser = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const [result] = await Policy.aggregate([
    { $lookup: { from: 'policycategories', localField: 'categoryId', foreignField: '_id', as: 'category' } },
    { $lookup: { from: 'policycarriers', localField: 'carrierId', foreignField: '_id', as: 'carrier' } },
    {
      $group: {
        _id: '$userId',
        totalPolicies: { $sum: 1 },
        totalPremium: { $sum: '$premiumAmount' },
        policies: {
          $push: {
            policyNumber: '$policyNumber',
            startDate: '$startDate',
            endDate: '$endDate',
            premiumAmount: '$premiumAmount',
            category: { $first: '$category.categoryName' },
            company: { $first: '$carrier.companyName' }
          }
        }
      }
    },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        firstName: '$user.firstName',
        email: '$user.email',
        totalPolicies: 1,
        totalPremium: { $round: ['$totalPremium', 2] },
        policies: 1
      }
    },
    { $sort: { firstName: 1, userId: 1 } },
    {
      $facet: {
        data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
        total: [{ $count: 'count' }]
      }
    }
  ]).allowDiskUse(true);

  res.json({ page, limit, totalUsers: result.total[0]?.count || 0, data: result.data });
};
