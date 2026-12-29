export function Textarea({ label, error, className = '', id, rows = 3, ...props }) {
  const fieldId = id || props.name || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-charcoal">
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        rows={rows}
        className={`w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/75 transition-colors focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest/25 ${error ? 'border-terracotta' : 'border-border'}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-terracotta-dark">{error}</p>}
    </div>
  );
}
