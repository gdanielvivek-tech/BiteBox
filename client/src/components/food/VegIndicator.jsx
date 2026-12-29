export function VegIndicator({ isVeg, showLabel = false }) {
  return (
    <span className="inline-flex items-center gap-1.5" title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}>
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-[2px] border ${
          isVeg ? 'border-forest' : 'border-terracotta'
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${isVeg ? 'bg-forest' : 'bg-terracotta'}`}
        />
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-muted">{isVeg ? 'Vegetarian' : 'Non-veg'}</span>
      )}
    </span>
  );
}
