import ComingSoon from '../components/ComingSoon';
import MovieRow from '../components/MovieRow';
import Tonight from '../components/Tonight';
import usePageTitle from '../hooks/usePageTitle';
import { useRecentlyViewed } from '../context/RecentlyViewedContext';
import { getNowPlayingMovies, getPopularTV, getTopRatedMovies } from '../services/tmdb';

export default function Home() {
  usePageTitle('What to watch');
  const { items: recentlyViewed, clearRecent } = useRecentlyViewed();

  return (
    <main>
      <Tonight />

      <div className="mt-12 space-y-10 lg:mt-16 lg:space-y-14">
        {recentlyViewed.length > 0 && (
          <MovieRow
            title="Recently viewed"
            items={recentlyViewed}
            showType
            action={
              <button type="button" onClick={clearRecent} aria-label="Clear recently viewed" className="link py-2 text-sm text-haze">
                Clear
              </button>
            }
          />
        )}
        <MovieRow title="In cinemas now" fetcher={getNowPlayingMovies} mediaType="movie" />
        <ComingSoon />
        <MovieRow title="Popular TV shows" fetcher={getPopularTV} mediaType="tv" />
        <MovieRow title="Highest rated movies" fetcher={getTopRatedMovies} mediaType="movie" />
      </div>
    </main>
  );
}
