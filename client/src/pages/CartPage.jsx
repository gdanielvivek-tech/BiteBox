import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag, Trash2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { VegIndicator } from '../components/food/VegIndicator';
import { formatCurrency } from '../utils/format';

export function CartPage() {
  const { isAuthenticated } = useAuth();
  const { cart, loading, updateQuantity, removeItem, applyCoupon, removeCoupon } = useCart();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    const res = await applyCoupon(couponInput.trim());
    setCouponLoading(false);
    if (res.ok) setCouponInput('');
  };

  if (!isAuthenticated) {
    return (
      <div className="container-site py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Sign in to view your cart"
          description="Your selected dishes, customizations, and saved coupons stay synced securely with your BiteBox account."
          action={
            <Link to="/login" state={{ from: '/cart' }}>
              <Button>Sign in</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container-site py-16 text-center text-sm text-muted">Loading your cart...</div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container-site py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Explore our fresh biryanis, stone-oven pizzas, and seasonal specials to start your order."
          action={
            <Link to="/menu">
              <Button>Explore Menu</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { summary } = cart;
  const remainingForFree = Math.max(
    0,
    (summary.freeDeliveryThreshold || 599) - (summary.subtotal - summary.discount)
  );

  return (
    <div className="container-site py-10 lg:py-14">
      <div className="border-b border-border pb-6">
        <p className="eyebrow">Order review</p>
        <h1 className="editorial-heading mt-2 text-3xl sm:text-4xl">Shopping Cart</h1>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {remainingForFree > 0 ? (
            <div className="rounded-control border border-border bg-surface px-4 py-3 text-sm text-muted">
              Add <span className="font-semibold text-charcoal">{formatCurrency(remainingForFree)}</span>{' '}
              more for complimentary delivery.
            </div>
          ) : (
            <div className="rounded-control border border-forest/20 bg-forest/5 px-4 py-3 text-sm text-forest">
              Your order qualifies for complimentary delivery.
            </div>
          )}

          {cart.items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <Link
                to={`/menu/${item.food?.slug || item.food?._id}`}
                className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-control bg-ivory sm:w-28"
              >
                <img
                  src={item.food?.image}
                  alt={item.food?.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <VegIndicator isVeg={item.food?.isVeg} />
                  <Link
                    to={`/menu/${item.food?.slug || item.food?._id}`}
                    className="truncate text-base font-medium text-charcoal hover:text-forest"
                  >
                    {item.food?.name}
                  </Link>
                </div>

                {(item.selectedOptions?.length > 0 || item.selectedAddOns?.length > 0) && (
                  <p className="mt-1 text-xs text-muted">
                    {[
                      ...(item.selectedOptions || []).map((o) => o.choice),
                      ...(item.selectedAddOns || []).map((a) => `+ ${a.name}`),
                    ].join(' · ')}
                  </p>
                )}

                {item.specialInstructions && (
                  <p className="mt-1 text-xs italic text-muted">“{item.specialInstructions}”</p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex h-9 items-center rounded-control border border-border bg-ivory">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="flex h-full w-8 items-center justify-center text-charcoal hover:bg-border/50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="flex h-full w-8 items-center justify-center text-charcoal hover:bg-border/50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-charcoal">
                      {formatCurrency(item.lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item._id)}
                      aria-label="Remove item"
                      className="text-muted transition-colors hover:text-terracotta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link to="/menu" className="text-sm font-medium text-forest hover:underline">
              ← Continue shopping
            </Link>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-card border border-border bg-surface p-6">
            <h2 className="font-serif text-xl text-charcoal">Order Summary</h2>

            {/* Coupon */}
            <div className="mt-5 border-b border-border pb-5">
              {summary.coupon ? (
                <div className="flex items-center justify-between rounded-control border border-forest/20 bg-forest/5 px-3 py-2.5 text-sm">
                  <div className="flex items-center gap-2 text-forest">
                    <Tag className="h-4 w-4" />
                    <span className="font-medium">{summary.coupon.code}</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-xs font-medium text-terracotta-dark hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon code (e.g. WELCOME15)"
                    className="h-10 flex-1 rounded-control border border-border bg-ivory px-3 text-xs uppercase tracking-wider text-charcoal placeholder:normal-case placeholder:tracking-normal placeholder:text-muted focus:border-forest focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" size="sm" loading={couponLoading}>
                    Apply
                  </Button>
                </form>
              )}
              <p className="mt-2 text-[11px] text-muted">Try codes: WELCOME15 or FEAST100</p>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Subtotal</dt>
                <dd className="text-charcoal">{formatCurrency(summary.subtotal)}</dd>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-forest">
                  <dt>Discount</dt>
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
                <dt>Total</dt>
                <dd>{formatCurrency(summary.total)}</dd>
              </div>
            </dl>

            <Button
              size="lg"
              fullWidth
              className="mt-6"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
