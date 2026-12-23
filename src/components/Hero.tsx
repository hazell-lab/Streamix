import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Info, Pause, Play, Plus, Star } from 'lucide-react';
import LazyImage from './LazyImage';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';
import useFetch from '../hooks/useFetch';
import useReducedMotion from '../hooks/useReducedMotion';
import { useMyList } from '../context/MyListContext';
import { useTrailer } from '../context/TrailerContext';
import { getGenreMap, getTrending } from '../services/tmdb';
import { BACKDROP_WIDTHS, getMediaType, getRating, getTitle, getYear, imageSrcSet, imageUrl } from '../utils/helpers';

const SLIDES = 5;

// The text is stacked up from the bottom, so a long title on a short screen would
// reach the menu. Longer titles and shorter screens get smaller letters instead.
function getTitleSize(title: string): string {
  if (title.length > 48) return 'text-3xl sm:text-4xl lg:text-5xl';
  if (title.length > 32) return 'text-4xl sm:text-5xl lg:text-6xl';
  if (title.length > 20) return 'text-4xl sm:text-6xl lg:text-7xl short:lg:text-6xl';
  return 'text-5xl sm:text-7xl lg:text-8xl short:sm:text-[4.25rem]';
}

// Big cinematic banner that moves through today's trending titles.
// It waits while someone is pointing at it, using it, or watching a trailer.
export default function Hero() {
  const { data, loading, error, refetch } = useFetch(() => getTrending('all', 'day'), []);
  const { data: genreMap } = useFetch(getGenreMap, []);
  const { trailer } = useTrailer();
  const reducedMotion = useReducedMotion();
  const { isInList, toggle } = useMyList();

  const slides = useMemo(
    () => (data || []).filter((item) => item.backdrop_path && item.overview).slice(0, SLIDES),
    [data],
  );
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [busy, setBusy] = useState(false);

  // Start somewhere different on each visit.
  useEffect(() => {
    if (slides.length > 0) setActive(Math.floor(Math.random() * slides.length));
  }, [slides]);

  const featured = slides[active];
  const next = (active + 1) % Math.max(slides.length, 1);
  const previous = (active - 1 + slides.length) % Math.max(slides.length, 1);
  const waiting = stopped || busy || Boolean(trailer);

  if (loading) return <LoadingSkeleton variant="hero" />;

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-20">
        <ErrorMessage title="Couldn't load the featured title" message={error} onRetry={refetch} />
      </div>
    );
  }

  if (!featured) return null;

  const type = getMediaType(featured, 'movie');
  const title = getTitle(featured);
  const rating = getRating(featured);
  const saved = isInList(featured.id, type);
  const genres = (featured.genre_ids || []).map((id) => genreMap?.[id]).filter(Boolean).slice(0, 3);

  return (
    <section
      className="hero-height relative w-full overflow-hidden"
      aria-label="Trending today"
      onMouseEnter={() => setBusy(true)}
      onMouseLeave={() => setBusy(false)}
      onFocus={() => setBusy(true)}
      onBlur={() => setBusy(false)}
    >
      {/* The neighbours stay mounted, so one picture fades into the next. */}
      {slides.map((slide, index) =>
        index === active || index === next || index === previous ? (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${index === active ? 'opacity-100' : 'opacity-0'}`}
          >
            <LazyImage
              src={imageUrl(slide.backdrop_path, 'w1280')}
              srcSet={imageSrcSet(slide.backdrop_path, BACKDROP_WIDTHS)}
              // The banner is up to 85vh tall and the picture is 16:9, so tall screens need a wider file.
              sizes="max(100vw, 151vh)"
              alt=""
              className="h-full"
              imgClassName={`object-top ${index === active ? 'animate-drift' : ''}`}
              loading="eager"
              fetchpriority={index === active ? 'high' : 'low'}
            />
          </div>
        ) : null,
      )}

      {/* Cinematic gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/40" />

      <div className="page-x absolute inset-x-0 bottom-24 sm:bottom-36">
        <div key={featured.id} className="max-w-2xl space-y-4">
          <span className="inline-block animate-rise rounded bg-brand/90 px-2 py-1 text-xs font-bold uppercase tracking-widest">
            Trending today
          </span>

          <h1 className={`animate-rise font-display leading-none tracking-wide drop-shadow-lg ${getTitleSize(title)}`} style={{ animationDelay: '80ms' }}>
            {title}
          </h1>

          <div className="flex animate-rise flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80" style={{ animationDelay: '160ms' }}>
            {rating && (
              <span className="flex items-center gap-1 font-semibold text-emerald-400">
                <Star className="h-4 w-4" fill="currentColor" aria-hidden="true" />
                {rating}
              </span>
            )}
            <span>{getYear(featured)}</span>
            <span className="rounded border border-white/30 px-1.5 text-xs uppercase">
              {type === 'tv' ? 'TV Series' : 'Movie'}
            </span>
            {genres.length > 0 && <span className="text-white/60">{genres.join(' • ')}</span>}
          </div>

          <p className="line-clamp-3 max-w-xl animate-rise text-sm text-white/80 drop-shadow sm:text-base lg:text-lg" style={{ animationDelay: '240ms' }}>
            {featured.overview}
          </p>

          <div className="flex animate-rise flex-wrap gap-3 pt-1" style={{ animationDelay: '320ms' }}>
            <Link to={`/watch/${type}/${featured.id}`} className="btn btn-primary">
              <Play className="h-5 w-5" fill="currentColor" aria-hidden="true" />
              Play
            </Link>
            <Link to={`/${type}/${featured.id}`} className="btn btn-secondary">
              <Info className="h-5 w-5" aria-hidden="true" />
              More Info
            </Link>
            <button
              type="button"
              onClick={() => toggle(featured, type)}
              aria-pressed={saved}
              aria-label={saved ? `Remove ${title} from My List` : `Add ${title} to My List`}
              className="btn btn-secondary hidden sm:inline-flex"
            >
              {saved ? <Check className="h-5 w-5" aria-hidden="true" /> : <Plus className="h-5 w-5" aria-hidden="true" />}
              My List
            </button>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="mt-4 flex items-center gap-1">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show ${getTitle(slide)}`}
                aria-current={index === active}
                className="group/dot flex h-6 w-9 items-center"
              >
                <span className="block h-1 w-full overflow-hidden rounded-full bg-white/30 transition-colors group-hover/dot:bg-white/60">
                  {index === active && (
                    // The bar is also the timer: pausing it pauses the slideshow.
                    <span
                      className={`block h-full origin-left bg-white ${reducedMotion ? '' : 'animate-fill'}`}
                      style={{ animationPlayState: waiting ? 'paused' : 'running' }}
                      onAnimationEnd={reducedMotion ? undefined : () => setActive(next)}
                    />
                  )}
                </span>
              </button>
            ))}
            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setStopped((value) => !value)}
                aria-label={stopped ? 'Resume slideshow' : 'Pause slideshow'}
                className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                {stopped ? <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
