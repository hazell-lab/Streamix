import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import usePageTitle from '../hooks/usePageTitle';
import { useRecentlyViewed } from '../context/RecentlyViewedContext';
import { useWatchProgress } from '../context/WatchProgressContext';
import {
  getNowPlayingMovies,
  getPopularMovies,
  getPopularTV,
  getTopRatedMovies,
  getTrending,
  getUpcomingMovies,
} from '../services/tmdb';
import { getMediaType } from '../utils/helpers';
import type { MediaItem } from '../types/tmdb';

export default function Home() {
  usePageTitle('Home');

  const { items: recentlyViewed } = useRecentlyViewed();
  const { entries, getEntry, removeProgress } = useWatchProgress();

  const watchedShare = (item: MediaItem) => {
    const entry = getEntry(item.id, getMediaType(item));
    return entry ? Math.round((entry.time / entry.duration) * 100) : 0;
  };

  return (
    <main>
      <Hero />

      <div className="relative z-10 -mt-16 space-y-2 sm:-mt-28">
        {entries.length > 0 && (
          <MovieRow
            title="Continue Watching"
            items={entries.map((entry) => entry.item)}
            getProgress={watchedShare}
            onRemove={(item) => removeProgress(item.id, getMediaType(item))}
          />
        )}

        {recentlyViewed.length > 0 && <MovieRow title="Recently Viewed" items={recentlyViewed} />}

        <MovieRow title="Trending Now" fetcher={() => getTrending('all', 'week')} />
        <MovieRow title="Popular Movies" fetcher={getPopularMovies} mediaType="movie" />
        <MovieRow title="Top Rated" fetcher={getTopRatedMovies} mediaType="movie" />
        <MovieRow title="Now Playing" fetcher={getNowPlayingMovies} mediaType="movie" />
        <MovieRow title="Upcoming" fetcher={getUpcomingMovies} mediaType="movie" />
        <MovieRow title="Popular TV Shows" fetcher={getPopularTV} mediaType="tv" />
      </div>
    </main>
  );
}
