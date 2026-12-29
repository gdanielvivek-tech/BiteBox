import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const STYLES = {
  success: 'border-forest/25 bg-surface text-charcoal',
  error: 'border-terracotta/40 bg-surface text-charcoal',
  info: 'border-border bg-surface text-charcoal',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-control border px-4 py-3 shadow-elevated ${STYLES[toast.type] || STYLES.info}`}
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${toast.type === 'error' ? 'text-terracotta' : 'text-forest'}`}
            />
            <p className="flex-1 text-sm leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-muted hover:text-charcoal"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
