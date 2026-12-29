export function Input({ label, error, hint, className = '', id, ...props }) {
  const inputId = id || props.name || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-charcoal">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`h-11 w-full rounded-control border bg-surface px-3.5 text-sm text-charcoal placeholder:text-muted/75 transition-colors focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest/25 disabled:bg-ivory disabled:text-muted ${error ? 'border-terracotta' : 'border-border'}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-terracotta-dark">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
