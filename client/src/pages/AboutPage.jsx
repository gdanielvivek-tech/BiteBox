import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export function AboutPage() {
  return (
    <div className="container-site py-12 lg:py-16">
      <div className="max-w-2xl">
        <p className="eyebrow">About BiteBox</p>
        <h1 className="editorial-heading mt-3 text-4xl sm:text-5xl">
          Crafted like a dining room, delivered like a promise.
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-muted">
          BiteBox began in Indiranagar with one simple belief: food delivered home should carry the
          same restraint, balance, and warmth as food served straight from a neighborhood restaurant
          kitchen.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <img
            src="/images/brand-story.jpg"
            alt="BiteBox chef preparing dishes"
            className="aspect-[4/3] w-full rounded-card border border-border object-cover"
          />
        </div>
        <div className="space-y-5 lg:col-span-6">
          <h2 className="editorial-heading text-3xl">Our kitchen philosophy</h2>
          <p className="text-sm leading-relaxed text-muted">
            Instead of trying to serve everything, we keep a disciplined menu across beloved
            categories—each overseen by dedicated chefs who prep fresh stocks, ferment sourdough and
            dosa batter naturally, and blend whole spices in small daily batches.
          </p>
          <p className="text-sm leading-relaxed text-muted">
            Our packaging is chosen for both sustainability and temperature retention, so a crispy
            samosa stays crisp and a saffron dum biryani arrives fragrant.
          </p>
          <div className="grid grid-cols-3 gap-4 border-t border-border pt-6">
            <div>
              <p className="font-serif text-3xl text-forest">9</p>
              <p className="mt-1 text-xs text-muted">Focused categories</p>
            </div>
            <div>
              <p className="font-serif text-3xl text-forest">48h</p>
              <p className="mt-1 text-xs text-muted">Sourdough ferment</p>
            </div>
            <div>
              <p className="font-serif text-3xl text-forest">Daily</p>
              <p className="mt-1 text-xs text-muted">Spice roasting</p>
            </div>
          </div>
          <div className="pt-2">
            <Link to="/menu">
              <Button>Explore the Menu</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
