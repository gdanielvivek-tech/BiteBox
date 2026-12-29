import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { Food } from '../models/Food.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    availableFoods,
    totalFoods,
    revenueAgg,
    recentOrders,
    bestsellingFoods,
    salesSeriesRaw,
    statusBreakdownRaw,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({
      status: { $in: ['Order placed', 'Order confirmed', 'Preparing food', 'Out for delivery'] },
    }),
    Order.countDocuments({ status: 'Delivered' }),
    Order.countDocuments({ status: 'Cancelled' }),
    User.countDocuments({ role: 'customer' }),
    Food.countDocuments({ isAvailable: true }),
    Food.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$pricing.total' }, avgOrder: { $avg: '$pricing.total' } } },
    ]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(8),
    Food.find()
      .populate('category', 'name')
      .sort({ orderCount: -1, ratingAverage: -1 })
      .limit(6),
    Order.aggregate([
      {
        $match: {
          status: { $ne: 'Cancelled' },
          createdAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$pricing.total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const totalRevenue = Math.round(revenueAgg[0]?.total || 0);
  const averageOrderValue = Math.round(revenueAgg[0]?.avgOrder || 0);

  // Fill last 14 days so the sales chart has clean continuous dates
  const salesMap = new Map(salesSeriesRaw.map((d) => [d._id, d]));
  const salesSeries = [];
  for (let i = 13; i >= 0; i -= 1) {
    const dt = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = dt.toISOString().slice(0, 10);
    const label = dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const entry = salesMap.get(key);
    salesSeries.push({
      date: key,
      label,
      revenue: Math.round(entry?.revenue || 0),
      orders: entry?.orders || 0,
    });
  }

  res.json({
    success: true,
    stats: {
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalCustomers,
      availableFoods,
      totalFoods,
      totalRevenue,
      averageOrderValue,
    },
    salesSeries,
    statusBreakdown: statusBreakdownRaw.map((s) => ({ status: s._id, count: s.count })),
    recentOrders,
    bestsellingFoods,
  });
});

export const getCustomersAdmin = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'customer' };
  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
      { phone: { $regex: escaped, $options: 'i' } },
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, '$pricing.total', 0] },
        },
        lastOrderAt: { $max: '$createdAt' },
      },
    },
  ]);

  const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));
  const customers = users.map((u) => {
    const st = statsMap.get(u._id.toString());
    return {
      ...u,
      orderCount: st?.orderCount || 0,
      totalSpent: Math.round(st?.totalSpent || 0),
      lastOrderAt: st?.lastOrderAt || null,
    };
  });

  res.json({ success: true, customers });
});

export const getCustomerOrdersAdmin = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});
