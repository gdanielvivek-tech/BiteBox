import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({ title = 'Unable to load content', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-12 text-center">
      <AlertCircle className="mb-3 h-7 w-7 text-terracotta" />
      <h3 className="font-serif text-xl text-charcoal">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm text-muted">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
