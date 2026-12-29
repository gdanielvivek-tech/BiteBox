import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ArrowLeft, MapPin, CreditCard, RefreshCw } from 'lucide-react';
import api from '../api/client';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ErrorState } from '../components/ui/ErrorState';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  formatDateTime,
  getErrorMessage,
  ORDER_TIMELINE_STAGES,
} from '../utils/format';

export function OrderTrackingPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    setError('');
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      setError(getErrorMessage(err, 'Order not found.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await api.post(`/orders/${order._id}/cancel`, {
        reason: 'Cancelled by customer',
      });
      setOrder(data.order);
      showToast('Order cancelled.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container-site py-16 text-center text-sm text-muted">
        Loading order status...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-site py-16">
        <ErrorState title="Order unavailable" message={error} onRetry={loadOrder} />
      </div>
    );
  }

  const currentStageIndex = ORDER_TIMELINE_STAGES.indexOf(order.status);
  const canCancel = ['Order placed', 'Order confirmed'].includes(order.status);

  return (
    <div className="container-site py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/account"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-charcoal"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my orders
        </Link>
        <Button variant="secondary" size="sm" onClick={loadOrder}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh status
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="eyebrow">Order tracking</p>
          <h1 className="editorial-heading mt-1 text-3xl sm:text-4xl">{order.orderNumber}</h1>
          <p className="mt-1.5 text-sm text-muted">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          {canCancel && (
            <Button variant="danger" size="sm" loading={cancelling} onClick={handleCancel}>
              Cancel order
            </Button>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      <section className="mt-8 rounded-card border border-border bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-xl text-charcoal">Live Order Progress</h2>
        {order.status === 'Cancelled' ? (
          <div className="mt-4 rounded-control border border-[#DFB9B1] bg-[#FAF1EE] p-4 text-sm text-[#8E3B2B]">
            This order was cancelled. {order.cancellationReason && `Reason: ${order.cancellationReason}`}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-5">
            {ORDER_TIMELINE_STAGES.map((stage, idx) => {
              const completed = currentStageIndex >= idx;
              const isCurrent = currentStageIndex === idx;
              const historyMatch = order.statusHistory?.find((h) => h.status === stage);
              return (
                <div key={stage} className="relative flex items-start gap-3 md:flex-col md:gap-2.5">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                      completed
                        ? 'border-forest bg-forest text-ivory'
                        : 'border-border bg-ivory text-muted'
                    } ${isCurrent ? 'ring-4 ring-forest/15' : ''}`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <div>
                    <p
                      className={`text-sm ${
                        completed ? 'font-semibold text-charcoal' : 'text-muted'
                      }`}
                    >
                      {stage}
                    </p>
                    {historyMatch?.updatedAt && (
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatDateTime(historyMatch.updatedAt)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Items */}
        <section className="rounded-card border border-border bg-surface p-6 lg:col-span-7">
          <h2 className="font-serif text-xl text-charcoal">Items Ordered</h2>
          <ul className="mt-4 divide-y divide-border">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex items-start justify-between gap-4 py-4">
                <div className="flex items-start gap-3.5">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-16 rounded-control border border-border object-cover"
                    />
                  )}
                  <div>
                    <p className="text-sm font-medium text-charcoal">
                      {item.quantity} × {item.name}
                    </p>
                    {(item.selectedOptions?.length > 0 || item.selectedAddOns?.length > 0) && (
                      <p className="mt-0.5 text-xs text-muted">
                        {[
                          ...(item.selectedOptions || []).map((o) => o.choice),
                          ...(item.selectedAddOns || []).map((a) => `+ ${a.name}`),
                        ].join(' · ')}
                      </p>
                    )}
                    {item.specialInstructions && (
                      <p className="mt-0.5 text-xs italic text-muted">“{item.specialInstructions}”</p>
                    )}
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-charcoal">
                  {formatCurrency(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <dt>Subtotal</dt>
              <dd className="text-charcoal">{formatCurrency(order.pricing.subtotal)}</dd>
            </div>
            {order.pricing.discount > 0 && (
              <div className="flex justify-between text-forest">
                <dt>Discount {order.couponCode && `(${order.couponCode})`}</dt>
                <dd>−{formatCurrency(order.pricing.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <dt>Delivery fee</dt>
              <dd className="text-charcoal">
                {order.pricing.deliveryFee === 0 ? 'Free' : formatCurrency(order.pricing.deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>Tax</dt>
              <dd className="text-charcoal">{formatCurrency(order.pricing.tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-charcoal">
              <dt>Total</dt>
              <dd>{formatCurrency(order.pricing.total)}</dd>
            </div>
          </dl>
        </section>

        {/* Address & Payment */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-card border border-border bg-surface p-6">
            <div className="flex items-center gap-2 text-charcoal">
              <MapPin className="h-4 w-4 text-forest" />
              <h3 className="font-serif text-lg">Delivery Details</h3>
            </div>
            <p className="mt-3 text-sm font-medium text-charcoal">{order.customerDetails.name}</p>
            <p className="mt-1 text-sm text-muted leading-relaxed">
              {order.deliveryAddress.street}
              {order.deliveryAddress.landmark ? `, ${order.deliveryAddress.landmark}` : ''}
              <br />
              {order.deliveryAddress.city}
              {order.deliveryAddress.state ? `, ${order.deliveryAddress.state}` : ''} –{' '}
              {order.deliveryAddress.postalCode}
            </p>
            <p className="mt-2 text-xs text-muted">{order.customerDetails.phone}</p>
            {order.deliveryInstructions && (
              <p className="mt-3 rounded bg-ivory p-2.5 text-xs text-muted">
                Note: {order.deliveryInstructions}
              </p>
            )}
          </div>

          <div className="rounded-card border border-border bg-surface p-6">
            <div className="flex items-center gap-2 text-charcoal">
              <CreditCard className="h-4 w-4 text-forest" />
              <h3 className="font-serif text-lg">Payment Summary</h3>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted">Method</span>
              <span className="font-medium text-charcoal">
                {order.payment.method === 'COD' ? 'Cash on Delivery' : 'Razorpay Online'}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted">Status</span>
              <StatusBadge status={order.payment.status} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
