import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ShoppingBag, IndianRupee, Users, UtensilsCrossed, Clock, CheckCircle2 } from 'lucide-react';
import api from '../../api/client';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Table } from '../../components/ui/Table';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatCurrency, formatDateTime, getErrorMessage } from '../../utils/format';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return <div className="py-16 text-center text-sm text-muted">Loading dashboard metrics...</div>;
  }

  if (error || !data) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const { stats, salesSeries, recentOrders, bestsellingFoods } = data;

  const orderColumns = [
    {
      key: 'orderNumber',
      label: 'Order',
      render: (o) => <span className="font-medium text-charcoal">{o.orderNumber}</span>,
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (o) => o.customerDetails?.name || o.user?.name || 'Guest',
    },
    {
      key: 'total',
      label: 'Amount',
      render: (o) => <span className="font-medium">{formatCurrency(o.pricing.total)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (o) => <StatusBadge status={o.status} />,
    },
    {
      key: 'date',
      label: 'Placed',
      render: (o) => <span className="text-xs text-muted">{formatDateTime(o.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Analytics & Overview</p>
        <h1 className="editorial-heading mt-1 text-3xl">Dashboard</h1>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          hint={`Avg order: ${formatCurrency(stats.averageOrderValue)}`}
          icon={IndianRupee}
        />
        <StatCard
          label="Total Orders"
          value={stats.totalOrders}
          hint={`${stats.cancelledOrders} cancelled`}
          icon={ShoppingBag}
        />
        <StatCard
          label="Active / Pending Orders"
          value={stats.pendingOrders}
          hint="Needs kitchen or delivery attention"
          icon={Clock}
        />
        <StatCard
          label="Completed Orders"
          value={stats.completedOrders}
          hint="Delivered successfully"
          icon={CheckCircle2}
        />
        <StatCard
          label="Total Customers"
          value={stats.totalCustomers}
          hint="Registered customer accounts"
          icon={Users}
        />
        <StatCard
          label="Available Dishes"
          value={`${stats.availableFoods} / ${stats.totalFoods}`}
          hint="Currently active on menu"
          icon={UtensilsCrossed}
        />
      </div>

      {/* Sales Analytics Chart */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section className="rounded-card border border-border bg-surface p-6 xl:col-span-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl text-charcoal">Sales Analytics (Last 14 Days)</h2>
              <p className="mt-0.5 text-xs text-muted">Daily confirmed order revenue in INR</p>
            </div>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesSeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="biteboxRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#243D32" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#243D32" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE8E0" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#73766F', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#73766F', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#EAE8E0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#243D32"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#biteboxRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Bestselling Products */}
        <section className="rounded-card border border-border bg-surface p-6 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-charcoal">Bestsellers</h2>
            <Link to="/admin/foods" className="text-xs font-medium text-forest hover:underline">
              Manage
            </Link>
          </div>
          <ul className="mt-5 divide-y divide-border">
            {bestsellingFoods.map((dish) => (
              <li key={dish._id} className="flex items-center gap-3 py-3">
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="h-11 w-12 rounded-[5px] border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-charcoal">{dish.name}</p>
                  <p className="text-xs text-muted">
                    {dish.orderCount} orders · {formatCurrency(dish.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Orders */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-charcoal">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm font-medium text-forest hover:underline">
            View all orders →
          </Link>
        </div>
        <Table columns={orderColumns} rows={recentOrders} emptyMessage="No orders placed yet." />
      </section>
    </div>
  );
}
