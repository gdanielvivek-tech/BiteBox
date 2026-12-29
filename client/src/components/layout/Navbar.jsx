import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(trimmed ? `/menu?search=${encodeURIComponent(trimmed)}` : '/menu');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-ivory/95 backdrop-blur-sm">
      <div className="container-site flex h-18 items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2.5 text-charcoal">
          <span className="flex h-8 w-8 items-center justify-center rounded-[5px] bg-forest font-serif text-base text-ivory">
            B
          </span>
          <span className="font-serif text-[22px] tracking-tight">BiteBox</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm transition-colors ${
                  isActive ? 'font-medium text-forest' : 'text-muted hover:text-charcoal'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search menu"
            className="flex h-10 w-10 items-center justify-center rounded-control text-charcoal transition-colors hover:bg-border/50"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-control text-charcoal transition-colors hover:bg-border/50"
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            {cart.itemCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-ivory">
                {cart.itemCount}
              </span>
            )}
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              title="Admin Dashboard"
              className="hidden h-9 items-center gap-1.5 rounded-control border border-border bg-surface px-3 text-xs font-medium text-forest transition-colors hover:border-forest sm:inline-flex"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            to={isAuthenticated ? '/account' : '/login'}
            className="hidden h-9 items-center gap-1.5 rounded-control border border-border bg-surface px-3.5 text-sm font-medium text-charcoal transition-colors hover:border-charcoal/40 sm:inline-flex"
          >
            <User className="h-4 w-4" />
            {isAuthenticated ? 'Account' : 'Sign in'}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-control text-charcoal hover:bg-border/50 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border bg-surface py-3">
          <form onSubmit={handleSearch} className="container-site flex items-center gap-3">
            <Search className="h-4 w-4 shrink-0 text-muted" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search biryani, sourdough pizza, masala dosa..."
              className="h-10 flex-1 bg-transparent text-sm text-charcoal placeholder:text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-control bg-forest px-4 py-2 text-xs font-medium text-ivory hover:bg-forest-dark"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-border bg-surface md:hidden">
          <nav className="container-site flex flex-col py-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `border-b border-border/60 py-3 text-sm ${
                    isActive ? 'font-medium text-forest' : 'text-charcoal'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm font-medium text-forest"
            >
              {isAuthenticated ? 'My Account' : 'Sign in / Register'}
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="border-t border-border/60 pt-3 text-sm font-medium text-terracotta-dark"
              >
                Admin Dashboard
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
