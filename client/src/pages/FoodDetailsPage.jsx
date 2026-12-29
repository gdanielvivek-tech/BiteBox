import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Heart, Minus, Plus, Star, Users } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { VegIndicator } from '../components/food/VegIndicator';
import { RatingStars } from '../components/food/RatingStars';
import { FoodCard } from '../components/food/FoodCard';
import { Button } from '../components/ui/Button';
import { Textarea } from '../components/ui/Textarea';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { formatCurrency, formatDate, getErrorMessage } from '../utils/format';

export function FoodDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshUser } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [food, setFood] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [instructions, setInstructions] = useState('');
  const [adding, setAdding] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadDish = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/foods/${slug}`);
      setFood(data.food);
      setRelated(data.relatedFoods || []);
      setReviews(data.reviews || []);

      // Pre-select first choice for required customization groups
      const defaults = {};
      (data.food.customizations || []).forEach((group) => {
        if (group.options?.length > 0) {
          defaults[group.title] = group.options[0].name;
        }
      });
      setSelectedOptions(defaults);
      setSelectedAddOns([]);
      setQuantity(1);
      setInstructions('');
    } catch (err) {
      setError(getErrorMessage(err, 'Dish not found.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDish();
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const isWishlisted = useMemo(() => {
    if (!user?.wishlist || !food) return false;
    return user.wishlist.some((item) => (item._id || item) === food._id);
  }, [user, food]);

  const computedUnitPrice = useMemo(() => {
    if (!food) return 0;
    let total = Number(food.price) || 0;
    (food.customizations || []).forEach((group) => {
      const chosen = selectedOptions[group.title];
      const opt = (group.options || []).find((o) => o.name === chosen);
      if (opt) total += Number(opt.priceDelta) || 0;
    });
    selectedAddOns.forEach((addOn) => {
      total += Number(addOn.price) || 0;
    });
    return total;
  }, [food, selectedOptions, selectedAddOns]);

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.name === addOn.name)
        ? prev.filter((a) => a.name !== addOn.name)
        : [...prev, addOn]
    );
  };

  const handleAddToCart = async () => {
    setAdding(true);
    const formattedOptions = Object.entries(selectedOptions).map(([group, choice]) => ({
      group,
      choice,
    }));
    const res = await addItem({
      foodId: food._id,
      quantity,
      selectedOptions: formattedOptions,
      selectedAddOns,
      specialInstructions: instructions,
    });
    setAdding(false);
    if (res?.requiresAuth) {
      navigate('/login', { state: { from: `/menu/${slug}` } });
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      showToast('Sign in to save dishes to your wishlist.', 'info');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/auth/wishlist/${food._id}`);
      showToast(data.message);
      refreshUser();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/menu/${slug}` } });
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post('/reviews', {
        foodId: food._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      showToast(data.message);
      setReviewComment('');
      loadDish();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="container-site py-10">
        <Skeleton className="mb-6 h-5 w-32" />
        <div className="grid gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] w-full lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="container-site py-14">
        <ErrorState title="Dish unavailable" message={error} onRetry={() => navigate('/menu')} />
      </div>
    );
  }

  return (
    <div className="container-site py-8 lg:py-12">
      <Link
        to="/menu"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-charcoal"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to menu
      </Link>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Image */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-card border border-border bg-surface">
            <img
              src={food.image}
              alt={food.name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-forest" />
              Prep time: ~{food.preparationTime} mins
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-forest" />
              {food.servingSize}
            </span>
            {food.spiceLevel && food.spiceLevel !== 'None' && (
              <span>Spice level: {food.spiceLevel}</span>
            )}
          </div>
        </div>

        {/* Details & Customization */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <VegIndicator isVeg={food.isVeg} showLabel />
              {food.category?.name && (
                <Link
                  to={`/menu?category=${food.category.slug}`}
                  className="text-xs uppercase tracking-[0.1em] text-muted hover:text-forest"
                >
                  {food.category.name}
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                isWishlisted
                  ? 'border-terracotta/40 bg-terracotta/10 text-terracotta'
                  : 'border-border bg-surface text-muted hover:text-charcoal'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-terracotta' : ''}`} />
            </button>
          </div>

          <h1 className="editorial-heading mt-3 text-3xl sm:text-4xl">{food.name}</h1>

          <div className="mt-3 flex items-center gap-4">
            <span className="text-2xl font-semibold text-charcoal">
              {formatCurrency(food.price)}
            </span>
            {food.ratingCount > 0 && (
              <RatingStars rating={food.ratingAverage} count={food.ratingCount} size="md" />
            )}
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-muted">{food.description}</p>

          {/* Customization Groups */}
          {(food.customizations || []).length > 0 && (
            <div className="mt-7 space-y-5 border-t border-border pt-6">
              {food.customizations.map((group) => (
                <div key={group.title}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-charcoal">{group.title}</h3>
                    {group.required && <span className="text-xs text-muted">Required</span>}
                  </div>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {group.options.map((opt) => {
                      const active = selectedOptions[group.title] === opt.name;
                      return (
                        <button
                          key={opt.name}
                          type="button"
                          onClick={() =>
                            setSelectedOptions((prev) => ({ ...prev, [group.title]: opt.name }))
                          }
                          className={`flex items-center justify-between rounded-control border px-3.5 py-2.5 text-left text-sm transition-colors ${
                            active
                              ? 'border-forest bg-forest/5 font-medium text-forest'
                              : 'border-border bg-surface text-charcoal hover:border-charcoal/30'
                          }`}
                        >
                          <span>{opt.name}</span>
                          {opt.priceDelta > 0 && (
                            <span className="text-xs text-muted">
                              +{formatCurrency(opt.priceDelta)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add-ons */}
          {(food.addOns || []).length > 0 && (
            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-sm font-semibold text-charcoal">Optional add-ons</h3>
              <div className="mt-3 space-y-2">
                {food.addOns.map((addOn) => {
                  const checked = selectedAddOns.some((a) => a.name === addOn.name);
                  return (
                    <label
                      key={addOn.name}
                      className={`flex cursor-pointer items-center justify-between rounded-control border px-3.5 py-2.5 text-sm transition-colors ${
                        checked
                          ? 'border-forest bg-forest/5'
                          : 'border-border bg-surface hover:border-charcoal/30'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(addOn)}
                          className="h-4 w-4 rounded accent-forest"
                        />
                        {addOn.name}
                      </span>
                      <span className="text-xs font-medium text-muted">
                        +{formatCurrency(addOn.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special instructions */}
          <div className="mt-6">
            <Textarea
              label="Special instructions (optional)"
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g., Less oil, extra mint chutney, no onions..."
              maxLength={250}
            />
          </div>

          {/* Quantity & Add button */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 items-center rounded-control border border-border bg-surface">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-full w-11 items-center justify-center text-charcoal hover:bg-ivory"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                aria-label="Increase quantity"
                className="flex h-full w-11 items-center justify-center text-charcoal hover:bg-ivory"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              fullWidth
              disabled={!food.isAvailable}
              loading={adding}
              onClick={handleAddToCart}
            >
              {food.isAvailable
                ? `Add to Cart · ${formatCurrency(computedUnitPrice * quantity)}`
                : 'Currently Unavailable'}
            </Button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-border pt-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Guest feedback</p>
            <h2 className="editorial-heading mt-2 text-2xl sm:text-3xl">Share your review</h2>
            <p className="mt-2 text-sm text-muted">
              Ordered {food.name}? Let other diners know how it arrived.
            </p>
            <form onSubmit={handleSubmitReview} className="mt-5 space-y-4 rounded-card border border-border bg-surface p-5">
              <div>
                <p className="mb-2 text-sm font-medium text-charcoal">Your rating</p>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= reviewRating
                            ? 'fill-terracotta text-terracotta'
                            : 'text-border hover:text-muted'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <Textarea
                label="Comment"
                required
                minLength={5}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share what stood out about the flavor, freshness, or packaging..."
              />
              <Button type="submit" loading={submittingReview}>
                {isAuthenticated ? 'Post Review' : 'Sign in to Review'}
              </Button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted">
              {reviews.length} Review{reviews.length === 1 ? '' : 's'}
            </h3>
            {reviews.length === 0 ? (
              <div className="mt-4 rounded-card border border-border bg-surface p-8 text-center text-sm text-muted">
                No reviews yet for this dish. Be the first to share your experience.
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="rounded-card border border-border bg-surface p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-charcoal">
                        {rev.user?.name || 'BiteBox Customer'}
                      </span>
                      <span className="text-xs text-muted">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < rev.rating ? 'fill-terracotta text-terracotta' : 'text-border'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="editorial-heading text-2xl sm:text-3xl">You might also enjoy</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <FoodCard key={item._id} food={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
