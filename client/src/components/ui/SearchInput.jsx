import { Search, X } from 'lucide-react';

export function SearchInput({ value, onChange, onClear, placeholder = 'Search dishes...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="h-11 w-full rounded-control border border-border bg-surface pl-10 pr-9 text-sm text-charcoal placeholder:text-muted/80 transition-colors focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest/25"
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-charcoal"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
