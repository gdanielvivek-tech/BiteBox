export function Select({ label, error, children, className = '', id, ...props }) {
  const selectId = id || props.name || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-charcoal">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-11 w-full rounded-control border bg-surface px-3.5 text-sm text-charcoal transition-colors focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest/25 ${error ? 'border-terracotta' : 'border-border'}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-terracotta-dark">{error}</p>}
    </div>
  );
}
