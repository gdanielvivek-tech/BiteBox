import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import api from '../../api/client';
import { Table } from '../../components/ui/Table';
import { SearchInput } from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import {
  ALL_ORDER_STATUSES,
  formatCurrency,
  formatDateTime,
  getErrorMessage,
} from '../../utils/format';

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/admin/orders?${params.toString()}`);
      setOrders(data.orders || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, { status: nextStatus });
      showToast(data.message);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(data.order);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const columns = [
    {
      key: 'orderNumber',
      label: 'Order ID',
      render: (o) => <span className="font-semibold text-charcoal">{o.orderNumber}</span>,
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (o) => (
        <div>
          <p className="font-medium text-charcoal">{o.customerDetails?.name}</p>
          <p className="text-xs text-muted">{o.customerDetails?.phone}</p>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (o) => (
        <div>
          <p className="font-medium">{formatCurrency(o.pricing.total)}</p>
          <p className="text-[11px] text-muted">{o.payment.method}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Update Status',
      render: (o) => (
        <select
          value={o.status}
          onChange={(e) => handleStatusChange(o._id, e.target.value)}
          className="h-9 rounded-control border border-border bg-surface px-2.5 text-xs text-charcoal focus:border-forest focus:outline-none"
        >
          {ALL_ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (o) => <span className="text-xs text-muted">{formatDateTime(o.createdAt)}</span>,
    },
    {
      key: 'view',
      label: 'Details',
      render: (o) => (
        <button
          type="button"
          onClick={() => setSelectedOrder(o)}
          className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-charcoal hover:bg-ivory"
        >
          <Eye className="h-3.5 w-3.5" />
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Operations</p>
        <h1 className="editorial-heading mt-1 text-3xl">Order Management</h1>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          placeholder="Search order ID, name, phone..."
          className="flex-1 sm:max-w-sm"
        />
        <div className="w-full sm:w-52">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            {ALL_ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted">Loading orders...</div>
      ) : (
        <Table columns={columns} rows={orders} emptyMessage="No orders match your filter." />
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder?.orderNumber || 'Order Details'}
        subtitle={selectedOrder ? formatDateTime(selectedOrder.createdAt) : ''}
        maxWidth="max-w-xl"
      >
        {selectedOrder && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">Current Status</span>
              <StatusBadge status={selectedOrder.status} />
            </div>

            <div className="rounded-control border border-border bg-ivory p-4">
              <p className="font-medium text-charcoal">{selectedOrder.customerDetails.name}</p>
              <p className="text-xs text-muted">
                {selectedOrder.customerDetails.email} · {selectedOrder.customerDetails.phone}
              </p>
              <p className="mt-2 text-xs text-muted">
                {selectedOrder.deliveryAddress.street}
                {selectedOrder.deliveryAddress.landmark
                  ? `, ${selectedOrder.deliveryAddress.landmark}`
                  : ''}
                , {selectedOrder.deliveryAddress.city} – {selectedOrder.deliveryAddress.postalCode}
              </p>
            </div>

            <ul className="divide-y divide-border border-y border-border">
              {selectedOrder.items.map((item, i) => (
                <li key={i} className="flex justify-between py-3">
                  <div>
                    <p className="font-medium text-charcoal">
                      {item.quantity} × {item.name}
                    </p>
                    {item.specialInstructions && (
                      <p className="text-xs italic text-muted">“{item.specialInstructions}”</p>
                    )}
                  </div>
                  <span className="font-medium">{formatCurrency(item.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <dl className="space-y-1.5">
              <div className="flex justify-between text-muted">
                <dt>Subtotal</dt>
                <dd>{formatCurrency(selectedOrder.pricing.subtotal)}</dd>
              </div>
              {selectedOrder.pricing.discount > 0 && (
                <div className="flex justify-between text-forest">
                  <dt>Discount</dt>
                  <dd>−{formatCurrency(selectedOrder.pricing.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <dt>Delivery</dt>
                <dd>{formatCurrency(selectedOrder.pricing.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Tax</dt>
                <dd>{formatCurrency(selectedOrder.pricing.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-semibold text-charcoal">
                <dt>Total</dt>
                <dd>{formatCurrency(selectedOrder.pricing.total)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
}
