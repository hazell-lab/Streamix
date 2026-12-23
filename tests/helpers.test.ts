// Unit tests for the pure helper functions. Run with: npm test (Vitest).
import { expect, test } from 'vitest';
import {
  formatClock,
  isProgressEntry,
  getKnownFor,
  shuffle,
  formatRuntime,
  getErrorMessage,
  getMediaType,
  getRating,
  getTitle,
  getYear,
  imageSrcSet,
  imageUrl,
  isListItem,
  pickTrailer,
  toIsoDate,
  toListItem,
  uniqueById,
} from '../src/utils/helpers';

test('imageUrl builds a TMDB image URL, or null when there is no path', () => {
  expect(imageUrl('/abc.jpg')).toBe('https://image.tmdb.org/t/p/w500/abc.jpg');
  expect(imageUrl('/abc.jpg', 'w1280')).toBe('https://image.tmdb.org/t/p/w1280/abc.jpg');
  expect(imageUrl(null)).toBe(null);
});

test('getTitle works for movies, TV shows and missing data', () => {
  expect(getTitle({ title: 'Dune' })).toBe('Dune');
  expect(getTitle({ name: 'Severance' })).toBe('Severance');
  expect(getTitle({ original_name: 'Squid Game' })).toBe('Squid Game');
  expect(getTitle(null)).toBe('Untitled');
});

test('getYear reads release_date or first_air_date', () => {
  expect(getYear({ release_date: '2021-10-22' })).toBe('2021');
  expect(getYear({ first_air_date: '2022-02-18' })).toBe('2022');
  expect(getYear({})).toBe('TBA');
});

test('getRating rounds to one decimal and hides zero ratings', () => {
  expect(getRating({ vote_average: 7.849 })).toBe('7.8');
  expect(getRating({ vote_average: 0 })).toBe(null);
  expect(getRating({})).toBe(null);
});

test('getMediaType only accepts movie or tv', () => {
  expect(getMediaType({ media_type: 'tv' })).toBe('tv');
  expect(getMediaType({ media_type: 'person' })).toBe('movie');
  expect(getMediaType({}, 'tv')).toBe('tv');
});

test('formatRuntime turns minutes into "Xh Ym"', () => {
  expect(formatRuntime(155)).toBe('2h 35m');
  expect(formatRuntime(45)).toBe('45m');
  expect(formatRuntime(0)).toBe(null);
});

test('pickTrailer prefers official YouTube trailers', () => {
  const videos = [
    { site: 'Vimeo', type: 'Trailer', key: 'v1', official: true },
    { site: 'YouTube', type: 'Teaser', key: 't1' },
    { site: 'YouTube', type: 'Trailer', key: 'y1', official: false },
    { site: 'YouTube', type: 'Trailer', key: 'y2', official: true },
  ];
  expect(pickTrailer(videos)?.key).toBe('y2');
  expect(pickTrailer(videos.slice(0, 2))?.key).toBe('t1');
  expect(pickTrailer([])).toBe(null);
});

test('uniqueById removes duplicates but keeps a movie and show with the same id', () => {
  const items = [
    { id: 1, media_type: 'movie' },
    { id: 1, media_type: 'movie' },
    { id: 1, media_type: 'tv' },
  ];
  expect(uniqueById(items).length).toBe(2);
});

test('toListItem keeps only the fields saved to LocalStorage', () => {
  const saved = toListItem({ id: 7, title: 'Up', overview: 'long text', poster_path: '/p.jpg' }, 'movie');
  expect(saved.media_type).toBe('movie');
  expect(saved.poster_path).toBe('/p.jpg');
  expect(saved.backdrop_path).toBe(null);
  expect('overview' in saved).toBe(false);
});

test('isListItem accepts saved titles and rejects anything else in LocalStorage', () => {
  expect(isListItem({ id: 7, media_type: 'movie' })).toBe(true);
  expect(isListItem({ id: 7, media_type: 'person' })).toBe(false);
  expect(isListItem({ id: '7', media_type: 'tv' })).toBe(false);
  expect(isListItem(null)).toBe(false);
  expect(isListItem('hello')).toBe(false);
});

test('getErrorMessage reads Error messages and falls back for anything else', () => {
  expect(getErrorMessage(new Error('Network error'))).toBe('Network error');
  expect(getErrorMessage('oops')).toBe('Something went wrong.');
  expect(getErrorMessage(undefined, 'Custom fallback')).toBe('Custom fallback');
});

test('imageSrcSet lists each width, or nothing without a path', () => {
  expect(imageSrcSet('/a.jpg', [185, 342])).toBe(
    'https://image.tmdb.org/t/p/w185/a.jpg 185w, https://image.tmdb.org/t/p/w342/a.jpg 342w',
  );
  expect(imageSrcSet(null, [185])).toBeUndefined();
});

test('toIsoDate uses the local date', () => {
  expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});

test('getKnownFor puts well-known work first and skips talk shows', () => {
  const credit = (id: number, vote_count: number, genre_ids: number[] = []) => ({ id, vote_count, genre_ids, poster_path: '/p.jpg' });
  const person = { id: 1, name: 'Someone', profile_path: null, known_for_department: 'Acting' };
  const known = getKnownFor({
    ...person,
    combined_credits: { cast: [credit(1, 10), credit(2, 900), credit(3, 5000, [10767])], crew: [credit(4, 9999)] },
  });
  expect(known.map((item) => item.id)).toEqual([2, 1]);
});

test('shuffle keeps every item and leaves the original alone', () => {
  const original = [1, 2, 3, 4];
  expect([...shuffle(original)].sort()).toEqual([1, 2, 3, 4]);
  expect(original).toEqual([1, 2, 3, 4]);
});

test('formatClock writes times like a player', () => {
  expect(formatClock(75.9)).toBe('1:15');
  expect(formatClock(3675)).toBe('1:01:15');
  expect(formatClock(Number.NaN)).toBe('0:00');
});

test('isProgressEntry rejects damaged LocalStorage data', () => {
  const item = { id: 1, media_type: 'movie', poster_path: null, backdrop_path: null, vote_average: 0 };
  expect(isProgressEntry({ item, time: 10, duration: 100 })).toBe(true);
  expect(isProgressEntry({ item, time: 10, duration: 0 })).toBe(false);
  expect(isProgressEntry({ time: 10, duration: 100 })).toBe(false);
  expect(isProgressEntry(null)).toBe(false);
});
