// Made-up TMDB answers, so the tests need no key and give the same result every day.
import type { Episode, MediaDetails, MediaItem, MediaType, PagedResults, PersonDetails } from '../src/types/tmdb';

// The banner shows the first five of these. The titles are from short to very long.
export const BANNER_TITLES = [
  'Ray Gunn',
  'Avengers: Doomsday',
  'The Super Mario Galaxy Movie',
  'The Lord of the Rings: The Return of the King',
  'Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb',
];

const GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 878, name: 'Science Fiction' },
];

const OVERVIEW =
  'Two rival families are forced to share one very small boat after a storm. As the days pass and the food runs out, old secrets come up, new friendships are made, and nobody can agree on who is supposed to be steering.';

function item(id: number, title: string, type: MediaType = 'movie'): MediaItem {
  return {
    id,
    media_type: type,
    ...(type === 'movie' ? { title, release_date: '2024-02-27' } : { name: title, first_air_date: '2024-02-27' }),
    overview: OVERVIEW,
    poster_path: '/poster.jpg',
    backdrop_path: '/backdrop.jpg',
    vote_average: 8.1,
    vote_count: 5000,
    genre_ids: [28, 12, 878],
  };
}

const list = (from: number, name: string, type: MediaType) =>
  Array.from({ length: 20 }, (_, index) => item(from + index, `${name} ${index + 1}`, type));

const page = (results: MediaItem[]): PagedResults<MediaItem> => ({
  page: 1,
  total_pages: 1,
  total_results: results.length,
  results,
});

function details(type: MediaType, id: number): MediaDetails {
  return {
    ...item(id, type === 'movie' ? 'Dune: Part Two' : 'Breaking Bad', type),
    media_type: type,
    tagline: 'Long live the fighters.',
    genres: GENRES,
    runtime: 167,
    number_of_seasons: 1,
    number_of_episodes: 3,
    status: 'Released',
    original_language: 'en',
    seasons: [{ id: 1, name: 'Season 1', season_number: 1, episode_count: 3, air_date: '2024-02-27', poster_path: null }],
    videos: { results: [{ key: 'trailer', site: 'YouTube', type: 'Trailer', official: true, name: 'Trailer' }] },
    credits: { cast: [{ id: 1, name: 'Zendaya', character: 'Chani', credit_id: 'c1', profile_path: '/face.jpg' }] },
    similar: { results: list(400, 'Similar', type) },
    recommendations: { results: list(500, 'Recommended', type) },
  };
}

const EPISODES: Episode[] = ['Pilot', 'The Cat', 'The Bag'].map((name, index) => ({
  id: index + 1,
  name,
  episode_number: index + 1,
  air_date: '2024-02-27',
  overview: OVERVIEW,
  runtime: 48,
  still_path: '/still.jpg',
}));

const PERSON: PersonDetails = {
  id: 1,
  name: 'Zendaya',
  biography: OVERVIEW,
  birthday: '1996-09-01',
  profile_path: '/face.jpg',
  known_for_department: 'Acting',
  combined_credits: { cast: list(600, 'Role', 'movie') },
};

/** The answer to one TMDB request, or null when the tests don't know the address. */
export function answer(path: string, params: URLSearchParams): unknown {
  if (path === '/trending/all/day') return page(BANNER_TITLES.map((title, index) => item(100 + index, title)));
  if (/^\/genre\/(movie|tv)\/list$/.test(path)) return { genres: GENRES };
  if (path === '/search/multi') return page(list(700, params.get('query') ?? '', 'movie'));

  const one = /^\/(movie|tv)\/(\d+)$/.exec(path);
  if (one) return details(one[1] as MediaType, Number(one[2]));
  if (/^\/tv\/\d+\/season\/\d+$/.test(path)) return { overview: OVERVIEW, episodes: EPISODES };
  if (/^\/person\/\d+$/.test(path)) return PERSON;

  if (/^\/(trending|discover|movie|tv)\//.test(path)) {
    const tv = path.includes('/tv');
    return page(list(tv ? 300 : 200, tv ? 'Show' : 'Movie', tv ? 'tv' : 'movie'));
  }
  return null;
}
