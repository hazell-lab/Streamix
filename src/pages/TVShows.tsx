import BrowsePage, { type BrowseRow } from './BrowsePage';
import { getAiringTV, getPopularTV, getTopRatedTV } from '../services/tmdb';

const ROWS: BrowseRow[] = [
  { title: 'Most popular', fetcher: getPopularTV },
  { title: 'Highest rated', fetcher: getTopRatedTV },
  { title: 'On air now', fetcher: getAiringTV },
];

export default function TVShows() {
  return <BrowsePage mediaType="tv" title="TV shows" rows={ROWS} />;
}
