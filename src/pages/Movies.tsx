import BrowsePage, { type BrowseRow } from './BrowsePage';
import { getPopularMovies, getTopRatedMovies, getUpcomingMovies } from '../services/tmdb';

const ROWS: BrowseRow[] = [
  { title: 'Most popular', fetcher: getPopularMovies },
  { title: 'Highest rated', fetcher: getTopRatedMovies },
  { title: 'Coming to cinemas', fetcher: getUpcomingMovies },
];

export default function Movies() {
  return <BrowsePage mediaType="movie" title="Movies" rows={ROWS} />;
}
