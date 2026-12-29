import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-forest text-ivory hover:bg-forest-dark border border-forest',
  secondary: 'bg-surface text-charcoal border border-border hover:border-charcoal/40 hover:bg-ivory',
  accent: 'bg-terracotta text-ivory hover:bg-terracotta-dark border border-terracotta',
  ghost: 'bg-transparent text-charcoal hover:bg-border/50 border border-transparent',
  danger: 'bg-surface text-[#8E3B2B] border border-[#DFB9B1] hover:bg-[#FAF1EE]',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-[15px]',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
