import { Link } from 'react-router-dom';

export function CategoryCard({ category }) {
  return (
    <Link
      to={`/menu?category=${category.slug}`}
      className="group block overflow-hidden rounded-card border border-border bg-surface transition-shadow duration-200 hover:shadow-subtle"
    >
      <div className="aspect-[4/3] overflow-hidden bg-ivory">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex items-center justify-between px-4 py-3.5">
        <span className="text-sm font-medium text-charcoal transition-colors group-hover:text-forest">
          {category.name}
        </span>
        {typeof category.itemCount === 'number' && (
          <span className="text-xs text-muted">{category.itemCount}</span>
        )}
      </div>
    </Link>
  );
}
