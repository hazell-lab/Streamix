import { GRID_CLASSES, ROW_CARD_WIDTH } from '../utils/helpers';

interface LoadingSkeletonProps {
  variant?: 'ticket' | 'row' | 'grid' | 'details';
  count?: number;
}

const card = (
  <>
    <div className="skeleton aspect-[2/3] w-full rounded-lg" />
    <div className="skeleton mt-3 h-4 w-3/4" />
    <div className="skeleton mt-2 h-3 w-1/2" />
  </>
);

// Placeholders with the same shape as the content they stand in for.
export default function LoadingSkeleton({ variant = 'row', count }: LoadingSkeletonProps) {
  if (variant === 'ticket') {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-8" aria-busy="true" aria-label="Loading movies">
        <div className="skeleton h-[34rem] rounded-2xl lg:h-[41rem]" />
        <div className="order-first flex gap-3 overflow-hidden xl:order-none xl:flex-col">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton h-28 w-64 shrink-0 rounded-xl xl:w-auto xl:flex-1" />
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'grid') {
    return (
      <div className={GRID_CLASSES} aria-busy="true" aria-label="Loading titles">
        {Array.from({ length: count || 12 }).map((_, index) => (
          <div key={index}>{card}</div>
        ))}
      </div>
    );
  }

  if (variant === 'details') {
    return (
      <div className="page-x pt-6" aria-busy="true" aria-label="Loading details">
        <div className="skeleton aspect-video max-h-[26rem] w-full rounded-2xl" />
        <div className="mt-8 max-w-2xl space-y-4">
          <div className="skeleton h-12 w-2/3" />
          <div className="skeleton h-5 w-1/2" />
          <div className="skeleton h-28 w-full" />
        </div>
      </div>
    );
  }

  // 'row'
  return (
    <div className="page-x flex gap-4 overflow-hidden py-3 lg:gap-5" aria-busy="true" aria-label="Loading titles">
      {Array.from({ length: count || 8 }).map((_, index) => (
        <div key={index} className={`shrink-0 ${ROW_CARD_WIDTH}`}>{card}</div>
      ))}
    </div>
  );
}
