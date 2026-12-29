import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="container-site flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow text-terracotta-dark">404</p>
      <h1 className="editorial-heading mt-3 text-4xl sm:text-5xl">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        The page you are looking for might have moved or is no longer available.
      </p>
      <div className="mt-7 flex gap-3">
        <Link to="/">
          <Button>Go Home</Button>
        </Link>
        <Link to="/menu">
          <Button variant="secondary">Browse Menu</Button>
        </Link>
      </div>
    </div>
  );
}
