import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, MapPin, Heart, User as UserIcon, LogOut, Trash2, RotateCcw, Plus } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { FoodCard } from '../components/food/FoodCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { formatCurrency, formatDateTime, getErrorMessage } from '../utils/format';

const TABS = [
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'profile', label: 'Profile', icon: UserIcon },
];

export function AccountPage() {
  const { user, logout, refreshUser } = useAuth();
  const { fetchCart, resetLocalCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '',
    isDefault: false,
  });

  useEffect(() => {
    refreshUser();
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) setProfileForm({ name: user.name || '', phone: user.phone || '' });
  }, [user]);

  const handleLogout = () => {
    logout();
    resetLocalCart();
    navigate('/');
    showToast('Signed out.');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/auth/profile', profileForm);
      await refreshUser();
      showToast('Profile updated.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', addrForm);
      await refreshUser();
      setAddressModalOpen(false);
      setAddrForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        landmark: '',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '',
        isDefault: false,
      });
      showToast('Address saved.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      await refreshUser();
      showToast('Address removed.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleReorder = async (orderId) => {
    try {
      const { data } = await api.post(`/orders/${orderId}/reorder`);
      await fetchCart();
      showToast(data.message);
      if (data.addedCount > 0) navigate('/cart');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const wishlistItems = (user?.wishlist || []).filter((item) => item && typeof item === 'object');

  return (
    <div className="container-site py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="editorial-heading mt-1 text-3xl sm:text-4xl">Hello, {user?.name}</h1>
          <p className="mt-1 text-sm text-muted">{user?.email}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-control border px-4 py-2 text-sm transition-colors ${
                active
                  ? 'border-forest bg-forest font-medium text-ivory'
                  : 'border-border bg-surface text-charcoal hover:border-charcoal/40'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {tab === 'orders' && (
          <div>
            {loadingOrders ? (
              <p className="text-sm text-muted">Loading order history...</p>
            ) : orders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders yet"
                description="Your past and active orders will appear here once you place your first order."
                action={
                  <Link to="/menu">
                    <Button>Browse Menu</Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order._id} className="rounded-card border border-border bg-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                      <div>
                        <p className="text-sm font-semibold text-charcoal">{order.orderNumber}</p>
                        <p className="text-xs text-muted">{formatDateTime(order.createdAt)}</p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-3 text-sm text-muted">
                      {order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-base font-semibold text-charcoal">
                        {formatCurrency(order.pricing.total)}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleReorder(order._id)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reorder
                        </Button>
                        <Link to={`/orders/${order._id}`}>
                          <Button size="sm">Track order</Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'addresses' && (
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-charcoal">Saved Addresses</h2>
              <Button size="sm" onClick={() => setAddressModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Address
              </Button>
            </div>
            {(user?.addresses || []).length === 0 ? (
              <EmptyState
                icon={MapPin}
                title="No saved addresses"
                description="Save a home or work address for quicker checkout."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {user.addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="flex flex-col justify-between rounded-card border border-border bg-surface p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[11px] text-muted">Default</span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-medium text-charcoal">{addr.fullName}</p>
                      <p className="mt-1 text-sm text-muted">
                        {addr.street}
                        {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city} – {addr.postalCode}
                      </p>
                      <p className="mt-1 text-xs text-muted">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-terracotta-dark hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'wishlist' && (
          <div>
            {wishlistItems.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="Your wishlist is empty"
                description="Tap the heart icon on any dish to save it for later."
                action={
                  <Link to="/menu">
                    <Button variant="secondary">Explore Menu</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {wishlistItems.map((food) => (
                  <FoodCard key={food._id} food={food} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-lg space-y-4 rounded-card border border-border bg-surface p-6"
          >
            <h2 className="font-serif text-2xl text-charcoal">Profile Settings</h2>
            <Input
              label="Full Name"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
            />
            <Input label="Email Address" value={user?.email || ''} disabled />
            <Input
              label="Phone Number"
              value={profileForm.phone}
              onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
            />
            <Button type="submit" loading={savingProfile}>
              Save Changes
            </Button>
          </form>
        )}
      </div>

      <Modal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Add Delivery Address"
      >
        <form onSubmit={handleAddAddress} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Label"
              value={addrForm.label}
              onChange={(e) => setAddrForm((f) => ({ ...f, label: e.target.value }))}
              placeholder="Home, Office..."
            />
            <Input
              label="Recipient Name"
              required
              value={addrForm.fullName}
              onChange={(e) => setAddrForm((f) => ({ ...f, fullName: e.target.value }))}
            />
          </div>
          <Input
            label="Phone"
            required
            value={addrForm.phone}
            onChange={(e) => setAddrForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <Input
            label="Street Address"
            required
            value={addrForm.street}
            onChange={(e) => setAddrForm((f) => ({ ...f, street: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Landmark"
              value={addrForm.landmark}
              onChange={(e) => setAddrForm((f) => ({ ...f, landmark: e.target.value }))}
            />
            <Input
              label="Postal Code"
              required
              value={addrForm.postalCode}
              onChange={(e) => setAddrForm((f) => ({ ...f, postalCode: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="City"
              required
              value={addrForm.city}
              onChange={(e) => setAddrForm((f) => ({ ...f, city: e.target.value }))}
            />
            <Input
              label="State"
              value={addrForm.state}
              onChange={(e) => setAddrForm((f) => ({ ...f, state: e.target.value }))}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={addrForm.isDefault}
              onChange={(e) => setAddrForm((f) => ({ ...f, isDefault: e.target.checked }))}
              className="accent-forest"
            />
            Set as default address
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setAddressModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Address</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
