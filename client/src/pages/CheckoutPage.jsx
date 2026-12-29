import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Banknote, ShieldCheck } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Button } from '../components/ui/Button';
import { formatCurrency, getErrorMessage } from '../utils/format';

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [paymentConfig, setPaymentConfig] = useState({ razorpayEnabled: false, codEnabled: true });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [form, setForm] = useState({
    name: defaultAddr?.fullName || user?.name || '',
    email: user?.email || '',
    phone: defaultAddr?.phone || user?.phone || '',
    street: defaultAddr?.street || '',
    landmark: defaultAddr?.landmark || '',
    city: defaultAddr?.city || 'Bengaluru',
    state: defaultAddr?.state || 'Karnataka',
    postalCode: defaultAddr?.postalCode || '',
    deliveryInstructions: '',
  });

  useEffect(() => {
    api
      .get('/payments/config')
      .then((res) => setPaymentConfig(res.data))
      .catch(() => {});
  }, []);

  if (cart.items.length === 0) {
    return (
      <div className="container-site py-20 text-center">
        <h1 className="editorial-heading text-3xl">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted">Add dishes from the menu before checking out.</p>
        <Link to="/menu" className="mt-6 inline-block">
          <Button>Browse Menu</Button>
        </Link>
      </div>
    );
  }

  const updateField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const loadSavedAddress = (addr) => {
    setForm((f) => ({
      ...f,
      name: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state || '',
      postalCode: addr.postalCode,
    }));
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const finalizeOrder = async (extraPayment = {}) => {
    const { data } = await api.post('/orders', {
      customerDetails: { name: form.name, email: form.email, phone: form.phone },
      deliveryAddress: {
        street: form.street,
        landmark: form.landmark,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
      },
      deliveryInstructions: form.deliveryInstructions,
      paymentMethod,
      couponCode: cart.couponCode,
      ...extraPayment,
    });
    await fetchCart();
    showToast('Order placed! Preparing your meal.');
    navigate(`/orders/${data.order._id}`, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (paymentMethod === 'RAZORPAY' && paymentConfig.razorpayEnabled) {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          throw new Error('Could not load Razorpay checkout.');
        }
        const { data: rpOrder } = await api.post('/payments/razorpay/order');
        const options = {
          key: rpOrder.keyId,
          amount: rpOrder.amount,
          currency: rpOrder.currency,
          name: 'BiteBox',
          description: 'Food Order Payment',
          order_id: rpOrder.orderId,
          prefill: { name: form.name, email: form.email, contact: form.phone },
          theme: { color: '#243D32' },
          handler: async (response) => {
            try {
              await finalizeOrder({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            } catch (err) {
              showToast(getErrorMessage(err), 'error');
            } finally {
              setSubmitting(false);
            }
          },
          modal: { ondismiss: () => setSubmitting(false) },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        return;
      }

      await finalizeOrder();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not place order.'), 'error');
      setSubmitting(false);
    }
  };

  const { summary } = cart;

  return (
    <div className="container-site py-10 lg:py-14">
      <div className="border-b border-border pb-6">
        <p className="eyebrow">Final step</p>
        <h1 className="editorial-heading mt-2 text-3xl sm:text-4xl">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {/* Saved Addresses */}
          {user?.addresses?.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted">
                Saved addresses
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {user.addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => loadSavedAddress(addr)}
                    className="rounded-control border border-border bg-surface p-3.5 text-left transition-colors hover:border-forest"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                      {addr.label}
                    </p>
                    <p className="mt-1 text-sm font-medium text-charcoal">{addr.fullName}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {addr.street}, {addr.city} {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Customer Details */}
          <section className="rounded-card border border-border bg-surface p-6">
            <h2 className="font-serif text-xl text-charcoal">Customer Details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                value={form.name}
                onChange={updateField('name')}
                placeholder="Your full name"
              />
              <Input
                label="Phone Number"
                required
                type="tel"
                value={form.phone}
                onChange={updateField('phone')}
                placeholder="+91 98450 00000"
              />
              <Input
                label="Email Address"
                required
                type="email"
                value={form.email}
                onChange={updateField('email')}
                className="sm:col-span-2"
              />
            </div>
          </section>

          {/* Delivery Address */}
          <section className="rounded-card border border-border bg-surface p-6">
            <h2 className="font-serif text-xl text-charcoal">Delivery Address</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input
                label="Street Address / Flat / Building"
                required
                value={form.street}
                onChange={updateField('street')}
                placeholder="18 Defence Colony, 2nd Cross"
                className="sm:col-span-2"
              />
              <Input
                label="Landmark (optional)"
                value={form.landmark}
                onChange={updateField('landmark')}
                placeholder="Near Banyan Park"
              />
              <Input
                label="Postal Code"
                required
                value={form.postalCode}
                onChange={updateField('postalCode')}
                placeholder="560038"
              />
              <Input
                label="City"
                required
                value={form.city}
                onChange={updateField('city')}
              />
              <Input
                label="State"
                value={form.state}
                onChange={updateField('state')}
              />
              <Textarea
                label="Delivery Instructions (optional)"
                rows={2}
                value={form.deliveryInstructions}
                onChange={updateField('deliveryInstructions')}
                placeholder="Call upon arrival, leave at reception, etc."
                className="sm:col-span-2"
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-card border border-border bg-surface p-6">
            <h2 className="font-serif text-xl text-charcoal">Payment Method</h2>
            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-control border p-4 transition-colors ${
                  paymentMethod === 'COD'
                    ? 'border-forest bg-forest/5'
                    : 'border-border bg-surface hover:border-charcoal/30'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-forest"
                />
                <Banknote className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <p className="text-sm font-medium text-charcoal">Cash on Delivery</p>
                  <p className="text-xs text-muted">Pay in cash or UPI when your order arrives.</p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3.5 rounded-control border p-4 transition-colors ${
                  !paymentConfig.razorpayEnabled
                    ? 'cursor-not-allowed opacity-60 border-border bg-ivory'
                    : paymentMethod === 'RAZORPAY'
                      ? 'cursor-pointer border-forest bg-forest/5'
                      : 'cursor-pointer border-border bg-surface hover:border-charcoal/30'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  disabled={!paymentConfig.razorpayEnabled}
                  checked={paymentMethod === 'RAZORPAY'}
                  onChange={() => setPaymentMethod('RAZORPAY')}
                  className="mt-1 accent-forest"
                />
                <CreditCard className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <p className="text-sm font-medium text-charcoal">Razorpay (Test Mode)</p>
                  <p className="text-xs text-muted">
                    {paymentConfig.razorpayEnabled
                      ? 'Cards, UPI, and netbanking via Razorpay secure checkout.'
                      : 'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env to enable online checkout.'}
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-card border border-border bg-surface p-6">
            <h2 className="font-serif text-xl text-charcoal">Order Summary</h2>

            <ul className="mt-5 divide-y divide-border">
              {cart.items.map((item) => (
                <li key={item._id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-charcoal">
                      {item.quantity} × {item.food?.name}
                    </p>
                    {(item.selectedOptions?.length > 0 || item.selectedAddOns?.length > 0) && (
                      <p className="mt-0.5 text-xs text-muted">
                        {[
                          ...(item.selectedOptions || []).map((o) => o.choice),
                          ...(item.selectedAddOns || []).map((a) => a.name),
                        ].join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-medium text-charcoal">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Subtotal</dt>
                <dd className="text-charcoal">{formatCurrency(summary.subtotal)}</dd>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-forest">
                  <dt>Coupon ({summary.coupon?.code})</dt>
                  <dd>−{formatCurrency(summary.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <dt>Delivery fee</dt>
                <dd className="text-charcoal">
                  {summary.deliveryFee === 0 ? 'Free' : formatCurrency(summary.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Tax ({summary.taxRatePercent || 5}% GST)</dt>
                <dd className="text-charcoal">{formatCurrency(summary.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-charcoal">
                <dt>Total Payable</dt>
                <dd>{formatCurrency(summary.total)}</dd>
              </div>
            </dl>

            <Button type="submit" size="lg" fullWidth loading={submitting} className="mt-6">
              Place Order · {formatCurrency(summary.total)}
            </Button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-forest" />
              All prices verified securely on the BiteBox server.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
