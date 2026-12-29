import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { VegIndicator } from './VegIndicator';
import { RatingStars } from './RatingStars';
import { formatCurrency } from '../../utils/format';
import { useCart } from '../../context/CartContext';

export function FoodCard({ food }) {
  const { addItem } = useCart();
  const navigate = useNavigate();

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await addItem({ foodId: food._id, quantity: 1 });
    if (res?.requiresAuth) {
      navigate('/login');
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-shadow duration-200 hover:shadow-subtle">
      <Link to={`/menu/${food.slug || food._id}`} className="relative block aspect-[4/3] overflow-hidden bg-ivory">
        <img
          src={food.image}
          alt={food.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {!food.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-charcoal/55">
            <span className="rounded-[4px] bg-surface px-3 py-1 text-xs font-medium text-charcoal">
              Currently unavailable
            </span>
          </div>
        )}
        {food.isSeasonal && food.isAvailable && (
          <span className="absolute left-3 top-3 rounded-[4px] bg-surface/95 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-terracotta-dark border border-border">
            Seasonal
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <VegIndicator isVeg={food.isVeg} />
            {food.category?.name && (
              <span className="text-[11px] uppercase tracking-[0.08em] text-muted">
                {food.category.name}
              </span>
            )}
          </div>
          {food.ratingCount > 0 && <RatingStars rating={food.ratingAverage} count={food.ratingCount} />}
        </div>

        <Link to={`/menu/${food.slug || food._id}`} className="mt-2 block">
          <h3 className="text-[16px] font-medium leading-snug text-charcoal transition-colors group-hover:text-forest">
            {food.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{food.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-[16px] font-semibold text-charcoal">{formatCurrency(food.price)}</span>
          <button
            type="button"
            disabled={!food.isAvailable}
            onClick={handleQuickAdd}
            className="inline-flex h-9 items-center gap-1.5 rounded-control border border-forest bg-forest px-3.5 text-xs font-medium text-ivory transition-colors hover:bg-forest-dark disabled:cursor-not-allowed disabled:border-border disabled:bg-ivory disabled:text-muted"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
