import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorMessageProps {
  title?: string;
  message?: string | null;
  onRetry?: () => void;
  compact?: boolean;
  className?: string;
}

export default function ErrorMessage({
  title = 'Something went wrong',
  message = 'Please try again in a moment.',
  onRetry,
  compact = false,
  className = '',
}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className={`page-x flex flex-col items-start ${
        compact ? 'gap-3 py-6' : 'gap-4 py-12'
      } ${className}`}
    >
      <AlertTriangle className={compact ? 'h-6 w-6 text-rose' : 'h-10 w-10 text-rose'} aria-hidden="true" />
      <div className="max-w-md space-y-1">
        <h3 className={compact ? 'text-base font-semibold' : 'section-title'}>{title}</h3>
        <p className="text-haze">{message}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}
