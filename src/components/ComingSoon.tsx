import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import LazyImage from './LazyImage';
import useFetch from '../hooks/useFetch';
import { useMyList } from '../context/MyListContext';
import { getUpcomingMovies } from '../services/tmdb';
import { getReleaseDate, getTitle, imageUrl, toIsoDate } from '../utils/helpers';

// Parsed as local midnight, so the day never shifts with the time zone.
const dayAndMonth = (iso: string) => {
  const date = new Date(`${iso}T00:00:00`);
  return {
    day: date.getDate(),
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    weekday: date.toLocaleDateString('en-US', { weekday: 'long' }),
  };
};

// Films with a release date still ahead, in date order.
export default function ComingSoon() {
  const { data } = useFetch(getUpcomingMovies, []);
  const { isInList, toggle } = useMyList();

  const today = toIsoDate(new Date());
  const films = (data ?? [])
    .filter((film) => getReleaseDate(film) > today)
    .sort((a, b) => getReleaseDate(a).localeCompare(getReleaseDate(b)))
    .slice(0, 6);

  // An optional extra: if it fails or there is nothing dated, the page is complete without it.
  if (films.length === 0) return null;

  return (
    <section className="page-x" aria-labelledby="coming-soon">
      <h2 id="coming-soon" className="section-title">Coming to cinemas</h2>
      <ol className="mt-4 grid gap-x-12 md:grid-cols-2">
        {films.map((film) => {
          const title = getTitle(film);
          const saved = isInList(film.id, 'movie');
          const { day, month, weekday } = dayAndMonth(getReleaseDate(film));
          return (
            <li key={film.id} className="flex items-center gap-4 border-t border-velvet-line py-3">
              <time dateTime={getReleaseDate(film)} className="w-14 shrink-0 text-center">
                <span className="block font-display text-3xl font-extrabold leading-none">{day}</span>
                <span className="text-sm text-haze">{month}</span>
              </time>
              <Link to={`/movie/${film.id}`} className="group flex min-w-0 flex-1 items-center gap-4 rounded">
                <LazyImage src={imageUrl(film.poster_path, 'w185')} alt="" className="aspect-[2/3] w-12 shrink-0 rounded" />
                <span className="min-w-0">
                  <span className="line-clamp-2 font-semibold group-hover:underline">{title}</span>
                  <span className="block text-sm text-haze">{weekday}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => toggle(film, 'movie')}
                aria-pressed={saved}
                aria-label={saved ? `Remove ${title} from My List` : `Add ${title} to My List`}
                className="icon-btn"
              >
                {saved ? (
                  <BookmarkCheck className="h-5 w-5 text-ticket" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
