import type { ReactNode } from 'react';
import Carousel from './Carousel';
import MovieCard from './MovieCard';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';
import useFetch from '../hooks/useFetch';
import { ROW_CARD_WIDTH, getMediaType, hasImage } from '../utils/helpers';
import type { MediaItem, MediaType } from '../types/tmdb';

interface MovieRowProps {
  title: string;
  fetcher?: () => Promise<MediaItem[]>;
  items?: MediaItem[];
  mediaType?: MediaType;
  showType?: boolean;
  /** An extra control beside the title. */
  action?: ReactNode;
}

/**
 * A row of titles that scrolls sideways.
 * Provide EITHER `fetcher` (async function returning an array)
 * OR `items` (an array you already have).
 */
export default function MovieRow({ title, fetcher, items: itemsProp, mediaType = 'movie', showType, action }: MovieRowProps) {
  const { data, loading, error, refetch } = useFetch(fetcher || null, []);
  const items = (itemsProp ?? data ?? []).filter(hasImage);

  if (loading || error) {
    return (
      <section aria-label={title}>
        <h2 className="page-x section-title flex min-h-11 items-center">{title}</h2>
        {loading ? (
          <LoadingSkeleton variant="row" />
        ) : (
          <ErrorMessage compact title={`Couldn't load ${title}`} message={error} onRetry={refetch} />
        )}
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <Carousel title={title} count={items.length} action={action}>
      {items.map((item) => (
        <li key={`${getMediaType(item, mediaType)}-${item.id}`} className={`shrink-0 ${ROW_CARD_WIDTH}`}>
          <MovieCard item={item} mediaType={mediaType} showType={showType} />
        </li>
      ))}
    </Carousel>
  );
}
