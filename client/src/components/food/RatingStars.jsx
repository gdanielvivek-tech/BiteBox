import { Star } from 'lucide-react';

export function RatingStars({ rating = 0, count, showValue = true, size = 'sm' }) {
  if (!rating && !count) return null;
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <div className="inline-flex items-center gap-1 text-xs text-muted">
      <Star className={`${iconSize} fill-terracotta text-terracotta`} />
      {showValue && <span className="font-medium text-charcoal">{Number(rating).toFixed(1)}</span>}
      {typeof count === 'number' && count > 0 && <span>({count})</span>}
    </div>
  );
}
