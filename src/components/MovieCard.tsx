import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Play, Star } from 'lucide-react';
import LazyImage from './LazyImage';
import { useMyList } from '../context/MyListContext';
import { useTrailer } from '../context/TrailerContext';
import { getMediaType, getRating, getTitle, getYear, imageUrl, posterSrcSet } from '../utils/helpers';
import type { MediaItem, MediaType } from '../types/tmdb';

interface MovieCardProps {
  item: MediaItem;
  mediaType?: MediaType;
  /** Say whether each title is a movie or a show, for lists that mix the two. */
  showType?: boolean;
}

// One title: poster, name, year and rating, with quick trailer and My List buttons.
export default function MovieCard({ item, mediaType = 'movie', showType = false }: MovieCardProps) {
  const { isInList, toggle } = useMyList();
  const { openTrailer } = useTrailer();

  const type = getMediaType(item, mediaType);
  const title = getTitle(item);
  const rating = getRating(item);
  const saved = isInList(item.id, type);
  const posterPath = item.poster_path || item.backdrop_path;

  return (
    <article className="card">
      <div className="relative">
        <Link to={`/${type}/${item.id}`} aria-label={`View details for ${title}`} className="block rounded-lg">
          <LazyImage
            src={imageUrl(posterPath, 'w342')}
            srcSet={posterSrcSet(posterPath)}
            sizes="(min-width: 640px) 200px, 45vw"
            alt=""
            className="aspect-[2/3] rounded-lg"
          />
        </Link>

        <button
          type="button"
          onClick={() => openTrailer(item, type)}
          aria-label={`Play trailer for ${title}`}
          title="Play trailer"
          className="card-action left-2"
        >
          <Play className="h-4 w-4 translate-x-px" fill="currentColor" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => toggle(item, type)}
          aria-label={saved ? `Remove ${title} from My List` : `Add ${title} to My List`}
          aria-pressed={saved}
          title={saved ? 'Remove from My List' : 'Add to My List'}
          className="card-action right-2"
        >
          {saved ? <BookmarkCheck className="h-5 w-5" aria-hidden="true" /> : <Bookmark className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      <h3 className="mt-2.5 line-clamp-2 font-semibold leading-snug">{title}</h3>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-haze">
        <span>{getYear(item)}</span>
        {showType && <span>{type === 'tv' ? 'TV show' : 'Movie'}</span>}
        {rating && (
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-ticket" fill="currentColor" aria-hidden="true" />
            <span className="sr-only">Rating</span>
            <span>{rating}</span>
          </span>
        )}
      </p>
    </article>
  );
}
