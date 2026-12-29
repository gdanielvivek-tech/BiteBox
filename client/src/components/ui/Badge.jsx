const TONES = {
  neutral: 'bg-ivory text-charcoal border border-border',
  forest: 'bg-forest/10 text-forest border border-forest/15',
  terracotta: 'bg-terracotta/12 text-terracotta-dark border border-terracotta/25',
  solidForest: 'bg-forest text-ivory',
  solidTerracotta: 'bg-terracotta text-ivory',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] px-2.5 py-0.5 text-xs font-medium tracking-wide ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
