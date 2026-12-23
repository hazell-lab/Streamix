import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import ErrorMessage from './ErrorMessage';
import LazyImage from './LazyImage';
import useFetch from '../hooks/useFetch';
import { getSeason } from '../services/tmdb';
import { STILL_WIDTHS, formatDate, formatRuntime, imageSrcSet, imageUrl, toIsoDate } from '../utils/helpers';
import type { Episode, Season } from '../types/tmdb';

// Some seasons have hundreds of episodes, so a long one starts folded.
const FIRST_SHOWN = 10;

const countEpisodes = (count: number) => `${count} episode${count === 1 ? '' : 's'}`;

/** The episodes of a TV show, one season at a time. The season is kept in the URL (?season=2). */
export default function EpisodeList({ showId, seasons }: { showId: number; seasons: Season[] }) {
  const [params, setParams] = useSearchParams();
  const season = seasons.find((option) => String(option.season_number) === params.get('season')) ?? seasons[0];

  return (
    <section className="page-x py-6" aria-label="Episodes">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className="text-lg font-bold sm:text-xl md:text-2xl">Episodes</h2>
        {seasons.length > 1 ? (
          <div className="relative">
            <select
              aria-label="Season"
              value={season.season_number}
              onChange={(event) => {
                const next = new URLSearchParams(params);
                next.set('season', event.target.value);
                setParams(next, { replace: true });
              }}
              className="max-w-[80vw] cursor-pointer appearance-none truncate rounded-md border border-white/30 bg-surface-raised py-2.5 pl-4 pr-11 text-base font-semibold outline-none transition hover:border-white/60 focus-visible:border-white focus-visible:ring-1 focus-visible:ring-white"
            >
              {seasons.map((option) => (
                <option key={option.id} value={option.season_number}>
                  {option.name} ({countEpisodes(option.episode_count)})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2" aria-hidden="true" />
          </div>
        ) : (
          <p className="text-white/60">{countEpisodes(season.episode_count)}</p>
        )}
      </div>

      {/* Keyed, so every season starts folded. */}
      <SeasonEpisodes key={`${showId}-${season.season_number}`} showId={showId} season={season} />
    </section>
  );
}

function SeasonEpisodes({ showId, season }: { showId: number; season: Season }) {
  const { data, loading, error, refetch } = useFetch(
    () => getSeason(showId, season.season_number),
    [showId, season.season_number],
  );
  const [showAll, setShowAll] = useState(false);

  if (error) return <ErrorMessage title="Couldn't load the episodes" message={error} onRetry={refetch} />;

  if (loading || !data) {
    return (
      <div role="status" aria-label="Loading episodes" className="mt-4">
        {Array.from({ length: Math.min(season.episode_count, FIRST_SHOWN) }, (_, index) => (
          <div key={index} className="flex gap-4 border-t border-white/10 py-5 sm:gap-6 sm:pl-20">
            <div className="skeleton aspect-video w-32 shrink-0 sm:w-52" />
            <div className="flex-1 space-y-3 pt-1">
              <div className="skeleton h-5 w-1/2" />
              <div className="skeleton hidden h-12 max-w-2xl sm:block" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const episodes = data.episodes ?? [];
  if (episodes.length === 0) return <p className="mt-6 text-white/60">No episodes have been listed for this season yet.</p>;

  const shown = showAll ? episodes : episodes.slice(0, FIRST_SHOWN);

  return (
    <>
      {data.overview && <p className="mt-4 max-w-3xl leading-relaxed text-white/75">{data.overview}</p>}
      <ol className="mt-5 animate-fade-in">
        {shown.map((episode) => (
          <EpisodeRow key={episode.id} episode={episode} />
        ))}
      </ol>
      {episodes.length > FIRST_SHOWN && (
        <button type="button" onClick={() => setShowAll(!showAll)} aria-expanded={showAll} className="btn btn-secondary mt-2">
          {showAll ? 'Show fewer episodes' : `Show all ${episodes.length} episodes`}
        </button>
      )}
    </>
  );
}

function EpisodeRow({ episode }: { episode: Episode }) {
  const upcoming = Boolean(episode.air_date && episode.air_date > toIsoDate(new Date()));
  const date = formatDate(episode.air_date);
  const overview = episode.overview || (upcoming ? '' : 'No description is available for this episode.');

  return (
    <li className="grid grid-cols-[8rem,1fr] items-center gap-x-4 gap-y-3 border-t border-white/10 py-5 sm:grid-cols-[3.5rem,13rem,1fr] sm:gap-x-6">
      <span className="hidden text-center text-xl font-semibold tabular-nums text-white/50 sm:block" aria-hidden="true">
        {episode.episode_number}
      </span>
      <LazyImage
        src={imageUrl(episode.still_path, 'w500')}
        srcSet={imageSrcSet(episode.still_path, STILL_WIDTHS)}
        sizes="(min-width: 640px) 208px, 128px"
        alt=""
        className={`aspect-video rounded-md ${upcoming ? 'opacity-60' : ''}`}
      />
      {/* On phones the description drops below the picture, at full width. */}
      <div className="contents sm:block sm:max-w-3xl">
        <div>
          <h3 className="font-semibold leading-snug sm:text-lg">
            <span className="sm:sr-only">{episode.episode_number}.</span>{' '}
            {episode.name}
          </h3>
          <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-white/60">
            {date && <span>{upcoming ? `Airs ${date}` : date}</span>}
            {episode.runtime ? <span>{formatRuntime(episode.runtime)}</span> : null}
          </p>
        </div>
        {overview && <p className="col-span-2 text-sm leading-relaxed text-white/75 sm:mt-2">{overview}</p>}
      </div>
    </li>
  );
}
