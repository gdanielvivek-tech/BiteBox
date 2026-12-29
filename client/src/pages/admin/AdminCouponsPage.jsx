import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/format';

const EMPTY = {
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: '',
  minOrderValue: 0,
  maxDiscountAmount: 0,
  expiryDate: '',
  usageLimit: 100,
  isActive: true,
};

export function AdminCouponsPage() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/coupons');
      setCoupons(data.coupons || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/coupons', form);
      showToast('Coupon created.');
      setModalOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c) => {
    try {
      await api.put(`/admin/coupons/${c._id}`, { isActive: !c.isActive });
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    try {
      await api.delete(`/admin/coupons/${c._id}`);
      showToast('Coupon deleted.', 'info');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const columns = [
    { key: 'code', label: 'Code', render: (c) => <span className="font-semibold">{c.code}</span> },
    {
      key: 'discount',
      label: 'Discount',
      render: (c) =>
        c.discountType === 'percentage'
          ? `${c.discountValue}%${c.maxDiscountAmount ? ` (up to ${formatCurrency(c.maxDiscountAmount)})` : ''}`
          : `${formatCurrency(c.discountValue)} off`,
    },
    { key: 'min', label: 'Min Order', render: (c) => formatCurrency(c.minOrderValue) },
    { key: 'usage', label: 'Usage', render: (c) => `${c.usedCount} / ${c.usageLimit}` },
    { key: 'expiry', label: 'Expires', render: (c) => formatDate(c.expiryDate) },
    {
      key: 'status',
      label: 'Status',
      render: (c) => (
        <button type="button" onClick={() => toggleActive(c)}>
          <StatusBadge status={c.isActive ? 'Active' : 'Inactive'} />
        </button>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (c) => (
        <button
          type="button"
          onClick={() => handleDelete(c)}
          aria-label="Delete coupon"
          className="rounded border border-border p-1.5 text-muted hover:text-[#8E3B2B]"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Promotions</p>
          <h1 className="editorial-heading mt-1 text-3xl">Coupons</h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted">Loading coupons...</div>
      ) : (
        <Table columns={columns} rows={coupons} emptyMessage="No coupons configured." />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Coupon">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Coupon Code"
            required
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            placeholder="AUTUMN20"
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="20% off orders above ₹500"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Discount Type"
              value={form.discountType}
              onChange={(e) => setForm((f) => ({ ...f, discountType: e.target.value }))}
            >
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat Amount (₹)</option>
            </Select>
            <Input
              label="Discount Value"
              type="number"
              min="1"
              required
              value={form.discountValue}
              onChange={(e) => setForm((f) => ({ ...f, discountValue: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Min Order Value (₹)"
              type="number"
              min="0"
              value={form.minOrderValue}
              onChange={(e) => setForm((f) => ({ ...f, minOrderValue: e.target.value }))}
            />
            <Input
              label="Max Discount (₹)"
              type="number"
              min="0"
              value={form.maxDiscountAmount}
              onChange={(e) => setForm((f) => ({ ...f, maxDiscountAmount: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Expiry Date"
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
            />
            <Input
              label="Usage Limit"
              type="number"
              min="1"
              required
              value={form.usageLimit}
              onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create Coupon
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
