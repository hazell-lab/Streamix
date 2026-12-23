import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Play } from 'lucide-react';
import ErrorMessage from './ErrorMessage';
import LazyImage from './LazyImage';
import LoadingSkeleton from './LoadingSkeleton';
import TicketStub from './TicketStub';
import useFetch from '../hooks/useFetch';
import useNow from '../hooks/useNow';
import { useMyList } from '../context/MyListContext';
import { useTrailer } from '../context/TrailerContext';
import { getTonightPicks } from '../services/tmdb';
import {
  backdropSrcSet,
  formatRuntime,
  getDayPart,
  getEndTime,
  getRating,
  getTitle,
  getYear,
  imageUrl,
  toIsoDate,
} from '../utils/helpers';

// The home page opener: a few films to choose from, each with its finishing time.
export default function Tonight() {
  const now = useNow();
  const { data: films, loading, error, refetch } = useFetch(() => getTonightPicks(toIsoDate(new Date())), []);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { openTrailer } = useTrailer();
  const { isInList, toggle } = useMyList();

  const heading = (
    <header className="mb-4 lg:mb-8">
      <h1 className="page-title">What to watch {getDayPart(now)}</h1>
      <p className="mt-2 text-lg text-haze">Pick one to see when you'd be done.</p>
    </header>
  );

  if (loading) {
    return (
      <section className="page-x pt-6 lg:pt-8">
        {heading}
        <LoadingSkeleton variant="ticket" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-x pt-6 lg:pt-8">
        {heading}
        <ErrorMessage title="Couldn't load the movies" message={error} onRetry={refetch} />
      </section>
    );
  }

  if (!films || films.length === 0) return null;

  const film = films.find((item) => item.id === selectedId) ?? films[0];
  const title = getTitle(film);
  const rating = getRating(film);
  const saved = isInList(film.id, 'movie');

  return (
    <section className="page-x pt-6 lg:pt-8" aria-label="Movies to choose from">
      {heading}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-8">
        <article className="ticket ticket-stub-first" aria-label={title}>
          <div className="flex flex-col">
            <LazyImage
              src={imageUrl(film.backdrop_path, 'w1280')}
              srcSet={backdropSrcSet(film.backdrop_path)}
              sizes="(min-width: 1280px) 800px, 100vw"
              alt=""
              className="aspect-[16/9] lg:aspect-[21/10]"
              loading="eager"
              fetchpriority="high"
            />

            <div className="flex flex-1 flex-col gap-4 p-5 sm:p-7">
              <div>
                <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl">
                  {title}
                </h2>
                <p className="mt-2 flex flex-wrap gap-x-4 text-haze">
                  <span>{getYear(film)}</span>
                  <span>{(film.genres ?? []).slice(0, 3).map((genre) => genre.name).join(', ')}</span>
                  {rating && <span>Rated {rating} out of 10</span>}
                </p>
              </div>

              <p className="line-clamp-3 max-w-[68ch] lg:min-h-[4.5rem]">{film.overview}</p>

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
                <button type="button" onClick={() => openTrailer(film, 'movie')} className="btn btn-primary">
                  <Play className="h-5 w-5" fill="currentColor" aria-hidden="true" />
                  Watch trailer
                </button>
                <button
                  type="button"
                  onClick={() => toggle(film, 'movie')}
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${title} from My List` : `Add ${title} to My List`}
                  className="btn btn-secondary"
                >
                  {saved ? (
                    <BookmarkCheck className="h-5 w-5 text-ticket" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-5 w-5" aria-hidden="true" />
                  )}
                  {saved ? 'In My List' : 'Add to My List'}
                </button>
                <Link to={`/movie/${film.id}`} className="link px-2 py-2 font-semibold">
                  Cast and details
                </Link>
              </div>
            </div>
          </div>

          <div key={film.id} className="order-first grid animate-stub lg:order-none">
            <TicketStub runtime={film.runtime ?? 0} />
          </div>
        </article>

        <ul className="no-scrollbar relative order-first -mx-4 flex gap-3 overflow-x-auto px-4 py-1 sm:-mx-8 sm:px-8 xl:order-none xl:mx-0 xl:flex-col xl:justify-between xl:overflow-visible xl:p-0">
          {films.map((item) => {
            const active = item.id === film.id;
            const end = getEndTime(item.runtime ?? 0, now);
            return (
              <li key={item.id} className="w-64 shrink-0 xl:w-auto xl:flex-1">
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={active}
                  className={`flex h-full w-full items-center gap-4 rounded-xl border-2 p-2.5 text-left transition-colors ${
                    active ? 'border-ticket bg-velvet-raised' : 'border-transparent hover:bg-velvet-raised'
                  }`}
                >
                  <LazyImage
                    src={imageUrl(item.poster_path, 'w185')}
                    alt=""
                    className="aspect-[2/3] w-14 shrink-0 rounded-md"
                    loading="eager"
                  />
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-semibold leading-snug">{getTitle(item)}</span>
                    <span className="mt-1 block text-sm text-haze">
                      {formatRuntime(item.runtime)}, ends {end.clock} {end.period}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
