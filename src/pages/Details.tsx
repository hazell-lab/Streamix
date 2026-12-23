import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Play } from 'lucide-react';
import Carousel from '../components/Carousel';
import LazyImage from '../components/LazyImage';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import MovieRow from '../components/MovieRow';
import TicketStub from '../components/TicketStub';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import { useMyList } from '../context/MyListContext';
import { useRecentlyViewed } from '../context/RecentlyViewedContext';
import { useTrailer } from '../context/TrailerContext';
import { getDetails } from '../services/tmdb';
import {
  backdropSrcSet,
  formatDate,
  formatRuntime,
  getLanguageName,
  getRating,
  getReleaseDate,
  getTitle,
  getYear,
  imageUrl,
  posterSrcSet,
  toIsoDate,
} from '../utils/helpers';
import type { MediaType } from '../types/tmdb';

interface Fact {
  label: string;
  value: string | number | null | undefined;
}

// One page for both /movie/:id and /tv/:id (the route passes `mediaType`).
export default function Details({ mediaType }: { mediaType: MediaType }) {
  // Route params are always strings (and could be missing), so default to ''.
  const { id = '' } = useParams<{ id: string }>();
  const { data: details, loading, error, refetch } = useFetch(() => getDetails(mediaType, id), [mediaType, id]);

  const { openTrailer } = useTrailer();
  const { isInList, toggle } = useMyList();
  const { addRecent } = useRecentlyViewed();

  usePageTitle(details ? getTitle(details) : '');

  // Remember this title for the "Recently Viewed" row on the home page.
  useEffect(() => {
    if (details) addRecent(details, mediaType);
  }, [details, mediaType, addRecent]);

  if (loading) return <main><LoadingSkeleton variant="details" /></main>;

  if (error) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center">
        <ErrorMessage
          title={mediaType === 'tv' ? "Couldn't load this show" : "Couldn't load this movie"}
          message={error}
          onRetry={refetch}
        />
        <Link to="/" className="btn btn-secondary mt-2">Go to the home page</Link>
      </main>
    );
  }

  if (!details) return null;

  const isTV = mediaType === 'tv';
  const title = getTitle(details);
  const rating = getRating(details);
  const saved = isInList(details.id, mediaType);
  const genres = details.genres || [];
  const cast = (details.credits?.cast || []).slice(0, 15);
  const seasons = (details.seasons || []).filter((season) => season.season_number > 0);
  const similar = details.similar?.results || [];
  const recommendations = details.recommendations?.results || [];
  const browsePath = isTV ? '/tv' : '/movies';
  // An end time only makes sense for a movie you could start now.
  const released = Boolean(details.release_date && details.release_date <= toIsoDate(new Date()));
  const runtime = !isTV && released ? details.runtime : null;

  const length = isTV
    ? details.number_of_seasons
      ? `${details.number_of_seasons} season${details.number_of_seasons === 1 ? '' : 's'}`
      : null
    : formatRuntime(details.runtime);

  const allFacts: (Fact | null)[] = [
    { label: isTV ? 'First aired' : 'Release date', value: formatDate(getReleaseDate(details)) },
    isTV ? { label: 'Episodes', value: details.number_of_episodes } : null,
    { label: 'Status', value: details.status },
    { label: 'Original language', value: getLanguageName(details.original_language) },
    isTV ? { label: 'Network', value: details.networks?.map((network) => network.name).join(', ') } : null,
    isTV ? { label: 'Created by', value: details.created_by?.map((person) => person.name).join(', ') } : null,
  ];
  // Type guard: drops the nulls and empty values, and tells TypeScript the rest are Facts.
  const facts = allFacts.filter((fact): fact is Fact => Boolean(fact?.value));

  return (
    <main>
      <div className="page-x pt-2 sm:pt-6">
        {details.backdrop_path && (
          <LazyImage
            src={imageUrl(details.backdrop_path, 'w1280')}
            srcSet={backdropSrcSet(details.backdrop_path)}
            sizes="(min-width: 1440px) 1344px, 100vw"
            alt=""
            className="-mx-4 aspect-video max-h-[26rem] sm:mx-0 sm:w-full sm:rounded-2xl"
            imgClassName="object-[50%_25%]"
            loading="eager"
            fetchpriority="high"
          />
        )}

        <div className="mt-6 grid gap-x-10 gap-y-8 sm:mt-8 md:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
          <LazyImage
            src={imageUrl(details.poster_path, 'w500')}
            srcSet={posterSrcSet(details.poster_path)}
            sizes="16rem"
            alt=""
            className="hidden aspect-[2/3] self-start rounded-xl md:block"
            loading="eager"
          />

          <div className="space-y-6">
            <div>
              <h1 className="page-title lg:text-6xl">{title}</h1>
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-lg text-haze">
                <span>{getYear(details)}</span>
                {length && <span>{length}</span>}
                {rating && (
                  <span>
                    Rated <span className="font-semibold text-chalk">{rating}</span> by{' '}
                    {(details.vote_count || 0).toLocaleString()} people
                  </span>
                )}
              </p>
            </div>

            <p className="max-w-[68ch] text-lg leading-relaxed">
              {details.overview || 'No overview is available for this title yet.'}
            </p>

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => openTrailer(details, mediaType)} className="btn btn-primary">
                <Play className="h-5 w-5" fill="currentColor" aria-hidden="true" />
                Watch trailer
              </button>
              <button
                type="button"
                onClick={() => toggle(details, mediaType)}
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
            </div>

            <div className={runtime ? 'ticket' : 'rounded-2xl bg-velvet-raised'}>
              <dl className="grid grid-cols-2 content-center gap-x-6 gap-y-5 p-6 sm:grid-cols-3 sm:p-7">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-sm text-haze">{fact.label}</dt>
                    <dd className="mt-0.5 font-semibold">{fact.value}</dd>
                  </div>
                ))}
                {genres.length > 0 && (
                  <div className="col-span-full">
                    <dt className="text-sm text-haze">{genres.length === 1 ? 'Genre' : 'Genres'}</dt>
                    <dd className="mt-0.5 flex flex-wrap gap-x-5 gap-y-1 font-semibold">
                      {genres.map((genre) => (
                        <Link key={genre.id} to={`${browsePath}?genre=${genre.id}`} className="link">
                          {genre.name}
                        </Link>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
              {runtime ? <TicketStub runtime={runtime} /> : null}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 space-y-10 lg:mt-16 lg:space-y-14">
        {cast.length > 0 && (
          <Carousel title="Cast" count={cast.length}>
            {cast.map((person) => (
              <li key={`${person.id}-${person.credit_id || person.character}`} className="w-28 shrink-0 sm:w-32">
                <LazyImage
                  src={imageUrl(person.profile_path, 'w185')}
                  alt=""
                  className="aspect-[4/5] rounded-lg"
                />
                <p className="mt-2 font-semibold leading-snug">{person.name}</p>
                {person.character && <p className="line-clamp-2 text-sm text-haze">{person.character}</p>}
              </li>
            ))}
          </Carousel>
        )}

        {isTV && seasons.length > 0 && (
          <Carousel title="Seasons" count={seasons.length}>
            {seasons.map((season) => (
              <li key={season.id} className="w-36 shrink-0 sm:w-40">
                <LazyImage
                  src={imageUrl(season.poster_path, 'w342')}
                  alt=""
                  className="aspect-[2/3] rounded-lg"
                />
                <p className="mt-2 font-semibold leading-snug">{season.name}</p>
                <p className="text-sm text-haze">
                  {season.episode_count} episode{season.episode_count === 1 ? '' : 's'}
                  {season.air_date ? `, ${season.air_date.slice(0, 4)}` : ''}
                </p>
              </li>
            ))}
          </Carousel>
        )}

        <MovieRow title={isTV ? 'Similar shows' : 'Similar movies'} items={similar} mediaType={mediaType} />
        <MovieRow title={`If you like ${title}`} items={recommendations} mediaType={mediaType} />
      </div>
    </main>
  );
}
