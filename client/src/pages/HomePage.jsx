import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Clock, ChefHat, Star } from 'lucide-react';
import api from '../api/client';
import { FoodCard } from '../components/food/FoodCard';
import { CategoryCard } from '../components/food/CategoryCard';
import { FoodCardSkeleton, Skeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { formatCurrency, getErrorMessage } from '../utils/format';

export function HomePage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [seasonal, setSeasonal] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [catRes, featRes, seasRes, revRes] = await Promise.all([
          api.get('/categories'),
          api.get('/foods?featured=true&available=true&limit=4'),
          api.get('/foods?seasonal=true&available=true&limit=3'),
          api.get('/reviews/featured'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setFeatured(featRes.data.foods || []);
        setSeasonal(seasRes.data.foods || []);
        setReviews(revRes.data.reviews || []);
      } catch (err) {
        if (active) showToast(getErrorMessage(err, 'Could not load menu highlights.'), 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter', { email });
      showToast(data.message);
      setEmail('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-border bg-ivory">
        <div className="container-site grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-5">
            <p className="eyebrow text-terracotta-dark">Seasonal Kitchen · Bengaluru</p>
            <h1 className="editorial-heading mt-4 text-4xl sm:text-5xl lg:text-[56px]">
              Good food, made memorable.
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              Slow-simmered Indian classics, 48-hour sourdough pizzas, and crisp small plates—cooked
              fresh to order and delivered thoughtfully packed to your table.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/menu">
                <Button size="lg">
                  Explore Menu
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="secondary" size="lg">
                  Our Story
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-border pt-6 text-xs text-muted">
              <div>
                <span className="block text-sm font-semibold text-charcoal">35 mins</span>
                Average delivery
              </div>
              <div className="h-6 w-px bg-border" />
              <div>
                <span className="block text-sm font-semibold text-charcoal">Free over ₹599</span>
                Neighborhood delivery
              </div>
              <div className="h-6 w-px bg-border" />
              <div>
                <span className="block text-sm font-semibold text-charcoal">Daily fresh</span>
                Zero shortcuts
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-card border border-border bg-surface shadow-subtle">
              <img
                src="/images/hero-dining.jpg"
                alt="BiteBox signature dining table featuring saffron biryani, wood-fired Margherita pizza, and fresh chutneys"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Food Categories */}
      <section className="py-16 lg:py-20">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Explore the kitchen</p>
              <h2 className="editorial-heading mt-2 text-3xl sm:text-4xl">Browse by category</h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-forest-dark"
            >
              View full menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="overflow-hidden rounded-card border border-border bg-surface">
                    <Skeleton className="aspect-[4/3] w-full rounded-none" />
                    <div className="p-3.5">
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </div>
                ))
              : categories.slice(0, 9).map((category) => (
                  <CategoryCard key={category._id} category={category} />
                ))}
          </div>
        </div>
      </section>

      {/* Customer Favourites */}
      <section className="border-y border-border bg-surface py-16 lg:py-20">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Most ordered</p>
              <h2 className="editorial-heading mt-2 text-3xl sm:text-4xl">Customer favourites</h2>
            </div>
            <Link
              to="/menu?sort=popular"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-forest-dark"
            >
              See all popular <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <FoodCardSkeleton key={i} />)
              : featured.map((food) => <FoodCard key={food._id} food={food} />)}
          </div>
        </div>
      </section>

      {/* Seasonal Specials — Asymmetric Editorial List */}
      {seasonal.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="container-site">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <p className="eyebrow text-terracotta-dark">Limited menu</p>
                <h2 className="editorial-heading mt-2 text-3xl sm:text-4xl">Seasonal specials</h2>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Small-batch plates built around the season’s best produce—Ratnagiri Alphonso
                  mangoes, tender jackfruit, heirloom tomatoes, and roasted green cardamom.
                </p>
                <Link to="/menu?seasonal=true" className="mt-6 inline-block">
                  <Button variant="secondary">Explore seasonal plates</Button>
                </Link>
              </div>

              <div className="divide-y divide-border rounded-card border border-border bg-surface lg:col-span-8">
                {seasonal.map((dish) => (
                  <Link
                    key={dish._id}
                    to={`/menu/${dish.slug || dish._id}`}
                    className="group flex flex-col gap-5 p-5 transition-colors hover:bg-ivory/60 sm:flex-row sm:items-center"
                  >
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-control bg-ivory sm:w-40">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-terracotta-dark">
                          Seasonal
                        </span>
                        <span className="text-border">•</span>
                        <span className="text-xs text-muted">{dish.category?.name}</span>
                      </div>
                      <h3 className="mt-1 font-serif text-xl text-charcoal group-hover:text-forest">
                        {dish.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted">{dish.description}</p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <span className="text-base font-semibold text-charcoal">
                        {formatCurrency(dish.price)}
                      </span>
                      <span className="text-xs font-medium text-forest">View dish →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose BiteBox — Minimal Typographic Pillars */}
      <section className="border-y border-border bg-surface py-16">
        <div className="container-site">
          <div className="grid gap-8 md:grid-cols-3 md:gap-12">
            <div className="border-t border-charcoal/20 pt-5">
              <Leaf className="h-5 w-5 text-forest" />
              <h3 className="mt-4 text-lg font-medium text-charcoal">Honest, local sourcing</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                We partner with independent spice mills, organic farms, and local bakeries every
                morning so every plate tastes alive.
              </p>
            </div>
            <div className="border-t border-charcoal/20 pt-5">
              <ChefHat className="h-5 w-5 text-forest" />
              <h3 className="mt-4 text-lg font-medium text-charcoal">Cooked fresh to order</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                No batch reheating or shortcut bases. Every dosa is roasted, pizza blistered, and
                biryani unsealed only when your order arrives.
              </p>
            </div>
            <div className="border-t border-charcoal/20 pt-5">
              <Clock className="h-5 w-5 text-forest" />
              <h3 className="mt-4 text-lg font-medium text-charcoal">Thoughtful packaging</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Insulated, recyclable boxes designed to keep crisp textures crisp and warm gravies
                steaming through delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-16 lg:py-24">
        <div className="container-site grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-card border border-border bg-surface">
              <img
                src="/images/brand-story.jpg"
                alt="Chef garnishing a dish inside the BiteBox kitchen"
                loading="lazy"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="eyebrow">Our story</p>
            <h2 className="editorial-heading mt-3 text-3xl sm:text-4xl">
              Built like a neighborhood restaurant, engineered for effortless delivery.
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-muted">
              BiteBox started with a simple frustration: ordering food online often meant choosing
              between speed and craft. We built a single disciplined kitchen focused on dishes we
              truly love—slow-cooked biryanis, stone-oven sourdoughs, regional South Indian
              breakfasts, and honest comfort food.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              From grinding fresh masala blends each dawn to tracking every delivery step in real
              time, every detail is designed to make a weekday dinner feel just as memorable as a
              table booked weeks ahead.
            </p>
            <div className="mt-8">
              <Link to="/about">
                <Button variant="secondary">Read more about BiteBox</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Reviews from Database */}
      {reviews.length > 0 && (
        <section className="border-t border-border bg-surface py-16 lg:py-20">
          <div className="container-site">
            <div className="max-w-xl">
              <p className="eyebrow">From our guests</p>
              <h2 className="editorial-heading mt-2 text-3xl sm:text-4xl">
                Recent customer reviews
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {reviews.slice(0, 4).map((review) => (
                <figure
                  key={review._id}
                  className="flex flex-col justify-between rounded-card border border-border bg-ivory p-6"
                >
                  <div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating
                              ? 'fill-terracotta text-terracotta'
                              : 'text-border'
                          }`}
                        />
                      ))}
                    </div>
                    <blockquote className="mt-4 text-sm leading-relaxed text-charcoal">
                      “{review.comment}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-5 border-t border-border pt-4">
                    <p className="text-sm font-medium text-charcoal">
                      {review.user?.name || 'BiteBox Guest'}
                    </p>
                    {review.food && (
                      <Link
                        to={`/menu/${review.food.slug || review.food._id}`}
                        className="mt-0.5 block text-xs text-muted hover:text-forest"
                      >
                        Ordered {review.food.name}
                      </Link>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="bg-forest py-14 text-ivory lg:py-16">
        <div className="container-site flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-lg">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-ivory/70">
              Kitchen Notes
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-ivory">
              Seasonal menus and quiet offers.
            </h2>
            <p className="mt-2 text-sm text-ivory/75">
              One thoughtful email each month when new seasonal plates enter the kitchen. No noise.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="h-11 flex-1 rounded-control border border-ivory/25 bg-ivory/10 px-4 text-sm text-ivory placeholder:text-ivory/60 focus:border-ivory focus:outline-none"
            />
            <Button
              type="submit"
              variant="accent"
              loading={submitting}
              className="shrink-0"
            >
              Subscribe
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
