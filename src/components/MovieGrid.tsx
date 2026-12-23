import MovieCard from './MovieCard';
import { GRID_CLASSES, getMediaType } from '../utils/helpers';
import type { MediaItem, MediaType } from '../types/tmdb';

interface MovieGridProps {
  items: MediaItem[];
  mediaType?: MediaType;
  showType?: boolean;
}

// Responsive poster grid used by Search, Movies, TV shows and My List.
export default function MovieGrid({ items, mediaType = 'movie', showType }: MovieGridProps) {
  return (
    <ul className={GRID_CLASSES}>
      {items.map((item) => (
        <li key={`${getMediaType(item, mediaType)}-${item.id}`}>
          <MovieCard item={item} mediaType={mediaType} showType={showType} />
        </li>
      ))}
    </ul>
  );
}
