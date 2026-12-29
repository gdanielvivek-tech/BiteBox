import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/format';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => setForm(res.data.settings))
      .catch((err) => showToast(getErrorMessage(err), 'error'));
  }, [showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/settings', form);
      setForm(data.settings);
      showToast('Restaurant & delivery settings saved.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <div className="py-12 text-center text-sm text-muted">Loading settings...</div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="eyebrow">Configuration</p>
        <h1 className="editorial-heading mt-1 text-3xl">Restaurant & Delivery Settings</h1>
      </div>

      <form onSubmit={handleSave} className="space-y-6 rounded-card border border-border bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Restaurant Name"
            value={form.restaurantName || ''}
            onChange={(e) => setForm((f) => ({ ...f, restaurantName: e.target.value }))}
          />
          <Input
            label="Tagline"
            value={form.tagline || ''}
            onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
          />
          <Input
            label="Contact Email"
            value={form.contactEmail || ''}
            onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
          />
          <Input
            label="Contact Phone"
            value={form.contactPhone || ''}
            onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
          />
        </div>

        <Input
          label="Kitchen Address"
          value={form.address || ''}
          onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
        />

        <Input
          label="Opening Hours"
          value={form.openingHours || ''}
          onChange={(e) => setForm((f) => ({ ...f, openingHours: e.target.value }))}
        />

        <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <Input
            label="Delivery Fee (₹)"
            type="number"
            min="0"
            value={form.deliveryFee ?? 40}
            onChange={(e) => setForm((f) => ({ ...f, deliveryFee: Number(e.target.value) }))}
          />
          <Input
            label="Free Delivery Threshold (₹)"
            type="number"
            min="0"
            value={form.freeDeliveryThreshold ?? 599}
            onChange={(e) =>
              setForm((f) => ({ ...f, freeDeliveryThreshold: Number(e.target.value) }))
            }
          />
          <Input
            label="Tax Rate (%)"
            type="number"
            min="0"
            max="30"
            step="0.5"
            value={form.taxRatePercent ?? 5}
            onChange={(e) => setForm((f) => ({ ...f, taxRatePercent: Number(e.target.value) }))}
          />
          <Input
            label="Estimated Delivery (mins)"
            type="number"
            min="10"
            value={form.estimatedDeliveryMinutes ?? 35}
            onChange={(e) =>
              setForm((f) => ({ ...f, estimatedDeliveryMinutes: Number(e.target.value) }))
            }
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={Boolean(form.isOpen)}
            onChange={(e) => setForm((f) => ({ ...f, isOpen: e.target.checked }))}
            className="accent-forest"
          />
          Accepting live orders
        </label>

        <Button type="submit" loading={saving}>
          Save Settings
        </Button>
      </form>
    </div>
  );
}
