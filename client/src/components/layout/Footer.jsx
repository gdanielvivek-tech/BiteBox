import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-site py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5 text-charcoal">
              <span className="flex h-8 w-8 items-center justify-center rounded-[5px] bg-forest font-serif text-base text-ivory">
                B
              </span>
              <span className="font-serif text-[22px] tracking-tight">BiteBox</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Good food, made memorable. Thoughtfully sourced ingredients cooked to order in our
              neighborhood kitchen and delivered warm to your table.
            </p>
            <p className="mt-5 text-xs text-muted">Daily, 11:00 AM – 11:00 PM · Indiranagar, Bengaluru</p>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-charcoal">Explore</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link to="/menu" className="hover:text-forest">Full Menu</Link></li>
              <li><Link to="/menu?category=biryani" className="hover:text-forest">Biryani</Link></li>
              <li><Link to="/menu?category=pizza" className="hover:text-forest">Wood-Fired Pizza</Link></li>
              <li><Link to="/menu?category=south-indian" className="hover:text-forest">South Indian</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-charcoal">Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link to="/about" className="hover:text-forest">Our Story</Link></li>
              <li><Link to="/contact" className="hover:text-forest">Contact</Link></li>
              <li><Link to="/account" className="hover:text-forest">Order History</Link></li>
              <li><Link to="/cart" className="hover:text-forest">Your Cart</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-charcoal">Kitchen</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>42 Indiranagar 100 Feet Road</li>
              <li>Bengaluru, Karnataka 560038</li>
              <li>+91 80 4512 8890</li>
              <li>hello@bitebox.in</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} BiteBox Kitchens. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-charcoal">Kitchen Standards</Link>
            <Link to="/contact" className="hover:text-charcoal">Support</Link>
            <Link to="/admin" className="hover:text-charcoal">Staff Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
