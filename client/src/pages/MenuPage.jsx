import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Utensils } from 'lucide-react';
import api from '../api/client';
import { FoodCard } from '../components/food/FoodCard';
import { SearchInput } from '../components/ui/SearchInput';
import { Select } from '../components/ui/Select';
import { FoodCardSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Button } from '../components/ui/Button';

export function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [diet, setDiet] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [seasonalOnly, setSeasonalOnly] = useState(searchParams.get('seasonal') === 'true');

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
    if (searchParams.get('sort')) setSort(searchParams.get('sort'));
    setSeasonalOnly(searchParams.get('seasonal') === 'true');
  }, [searchParams]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchFoods = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category && category !== 'all') params.set('category', category);
      if (diet === 'veg') params.set('isVeg', 'true');
      if (diet === 'nonveg') params.set('isVeg', 'false');
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (availableOnly) params.set('available', 'true');
      if (seasonalOnly) params.set('seasonal', 'true');
      if (sort) params.set('sort', sort);

      const { data } = await api.get(`/foods?${params.toString()}`);
      setFoods(data.foods || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load the menu right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchFoods, 180);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, diet, maxPrice, sort, availableOnly, seasonalOnly]);

  const handleCategoryChange = (slug) => {
    setCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setDiet('all');
    setMaxPrice('');
    setSort('popular');
    setAvailableOnly(false);
    setSeasonalOnly(false);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="container-site py-10 lg:py-14">
      {/* Header */}
      <div className="border-b border-border pb-8">
        <p className="eyebrow">Fresh from the kitchen</p>
        <h1 className="editorial-heading mt-2 text-3xl sm:text-4xl lg:text-[44px]">Our Menu</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Explore regional Indian classics, stone-oven pizzas, handcrafted burgers, snacks, desserts,
          and small-batch beverages.
        </p>
      </div>

      {/* Category Pills */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => handleCategoryChange('all')}
          className={`shrink-0 rounded-control border px-4 py-2 text-sm transition-colors ${
            category === 'all'
              ? 'border-forest bg-forest font-medium text-ivory'
              : 'border-border bg-surface text-charcoal hover:border-charcoal/40'
          }`}
        >
          All Dishes
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => handleCategoryChange(cat.slug)}
            className={`shrink-0 rounded-control border px-4 py-2 text-sm transition-colors ${
              category === cat.slug
                ? 'border-forest bg-forest font-medium text-ivory'
                : 'border-border bg-surface text-charcoal hover:border-charcoal/40'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="mt-6 grid gap-3 rounded-card border border-border bg-surface p-4 md:grid-cols-12">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          placeholder="Search dishes or ingredients..."
          className="md:col-span-4"
        />

        <div className="md:col-span-2">
          <Select aria-label="Dietary filter" value={diet} onChange={(e) => setDiet(e.target.value)}>
            <option value="all">All Diets</option>
            <option value="veg">Vegetarian Only</option>
            <option value="nonveg">Non-Vegetarian</option>
          </Select>
        </div>

        <div className="md:col-span-2">
          <Select
            aria-label="Price filter"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          >
            <option value="">Any Price</option>
            <option value="200">Under ₹200</option>
            <option value="300">Under ₹300</option>
            <option value="400">Under ₹400</option>
            <option value="500">Under ₹500</option>
          </Select>
        </div>

        <div className="md:col-span-2">
          <Select aria-label="Sort menu" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest First</option>
          </Select>
        </div>

        <div className="flex items-center justify-between gap-2 md:col-span-2 md:justify-end">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-forest"
            />
            In stock
          </label>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-terracotta-dark hover:underline"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {loading ? 'Updating menu...' : `${foods.length} dish${foods.length === 1 ? '' : 'es'} found`}
        </span>
        {seasonalOnly && (
          <button
            type="button"
            onClick={() => setSeasonalOnly(false)}
            className="rounded-[4px] border border-terracotta/30 bg-terracotta/10 px-2.5 py-1 text-xs font-medium text-terracotta-dark"
          >
            Seasonal only ×
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="mt-5">
        {error ? (
          <ErrorState message={error} onRetry={fetchFoods} />
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <FoodCardSkeleton key={i} />
            ))}
          </div>
        ) : foods.length === 0 ? (
          <EmptyState
            icon={Utensils}
            title="No dishes match your filters"
            description="Try adjusting your search query, clearing dietary filters, or exploring another category."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Clear all filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {foods.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
