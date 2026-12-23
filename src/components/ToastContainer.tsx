import { AlertTriangle, Check, Info, X, type LucideIcon } from 'lucide-react';
import { useToast, type ToastType } from '../context/ToastContext';

// Record<ToastType, ...> means TypeScript errors if a toast type is missing a style.
const STYLES: Record<ToastType, { icon: LucideIcon; color: string }> = {
  success: { icon: Check, color: 'text-ticket' },
  info: { icon: Info, color: 'text-haze' },
  error: { icon: AlertTriangle, color: 'text-rose' },
};

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[120] flex flex-col items-center gap-2 px-4 md:bottom-8"
    >
      {toasts.map((toast) => {
        const { icon: Icon, color } = STYLES[toast.type];
        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-center gap-3 rounded-xl border border-haze bg-velvet-raised py-1.5 pl-4 pr-1.5"
          >
            <Icon className={`h-5 w-5 shrink-0 ${color}`} aria-hidden="true" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="icon-btn"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
