import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Table } from '../../components/ui/Table';
import { SearchInput } from '../../components/ui/SearchInput';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/format';

export function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get(
          `/admin/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`
        );
        setCustomers(data.customers || []);
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [search, showToast]);

  const viewHistory = async (customer) => {
    setSelectedCustomer(customer);
    try {
      const { data } = await api.get(`/admin/customers/${customer._id}/orders`);
      setHistory(data.orders || []);
    } catch {
      setHistory([]);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      render: (c) => (
        <div>
          <p className="font-medium text-charcoal">{c.name}</p>
          <p className="text-xs text-muted">{c.email}</p>
        </div>
      ),
    },
    { key: 'phone', label: 'Phone', render: (c) => c.phone || '—' },
    { key: 'orderCount', label: 'Orders', render: (c) => c.orderCount },
    { key: 'totalSpent', label: 'Total Spent', render: (c) => formatCurrency(c.totalSpent) },
    {
      key: 'joined',
      label: 'Joined',
      render: (c) => <span className="text-xs text-muted">{formatDate(c.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'History',
      render: (c) => (
        <button
          type="button"
          onClick={() => viewHistory(c)}
          className="text-xs font-medium text-forest hover:underline"
        >
          View orders
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Directory</p>
        <h1 className="editorial-heading mt-1 text-3xl">Customers</h1>
      </div>

      <SearchInput
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onClear={() => setSearch('')}
        placeholder="Search customer name, email, phone..."
        className="max-w-sm"
      />

      {loading ? (
        <div className="py-12 text-center text-sm text-muted">Loading customers...</div>
      ) : (
        <Table columns={columns} rows={customers} emptyMessage="No customers found." />
      )}

      <Modal
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name || 'Customer Orders'}
        subtitle={selectedCustomer?.email}
      >
        {history.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No orders placed by this customer yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {history.map((o) => (
              <div key={o._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-charcoal">{o.orderNumber}</p>
                  <p className="text-xs text-muted">{formatDate(o.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium">{formatCurrency(o.pricing.total)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
