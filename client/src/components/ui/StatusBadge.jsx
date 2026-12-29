const STATUS_STYLES = {
  'Order placed': 'bg-ivory text-charcoal border-border',
  'Order confirmed': 'bg-forest/8 text-forest border-forest/20',
  'Preparing food': 'bg-terracotta/12 text-terracotta-dark border-terracotta/30',
  'Out for delivery': 'bg-forest/12 text-forest border-forest/25',
  Delivered: 'bg-forest text-ivory border-forest',
  Cancelled: 'bg-[#FAF1EE] text-[#8E3B2B] border-[#DFB9B1]',
  Paid: 'bg-forest/10 text-forest border-forest/20',
  Pending: 'bg-ivory text-muted border-border',
  Refunded: 'bg-terracotta/12 text-terracotta-dark border-terracotta/25',
  Available: 'bg-forest/10 text-forest border-forest/20',
  Unavailable: 'bg-ivory text-muted border-border',
  Active: 'bg-forest/10 text-forest border-forest/20',
  Inactive: 'bg-ivory text-muted border-border',
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-[4px] border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES.Pending}`}
    >
      {status}
    </span>
  );
}
