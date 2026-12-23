// Unit tests for the pure helper functions. Run with: npm test (Vitest).
import { expect, test } from 'vitest';
import {
  getDayPart,
  getEndTime,
  getLanguageName,
  posterSrcSet,
  toIsoDate,
  formatRuntime,
  getErrorMessage,
  getMediaType,
  getRating,
  getTitle,
  getYear,
  imageUrl,
  isListItem,
  pickTrailer,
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

test('getEndTime adds the running time to now', () => {
  const now = new Date(2026, 0, 10, 20, 58);
  expect(getEndTime(136, now, 'en-GB')).toEqual({ clock: '23:14', period: '' });
  expect(getEndTime(136, now, 'en-US')).toEqual({ clock: '11:14', period: 'PM' });
});

test('getEndTime rolls past midnight', () => {
  expect(getEndTime(120, new Date(2026, 0, 10, 23, 30), 'en-GB').clock).toMatch(/^0?1:30$/);
});

test('getDayPart matches the time of day', () => {
  const at = (hour: number) => getDayPart(new Date(2026, 0, 10, hour));
  expect(at(4)).toBe('tonight');
  expect(at(5)).toBe('this morning');
  expect(at(12)).toBe('this afternoon');
  expect(at(17)).toBe('tonight');
});

test('toIsoDate uses the local date', () => {
  expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});

test('posterSrcSet lists each size, or nothing without a poster', () => {
  expect(posterSrcSet('/a.jpg')).toContain('/w342/a.jpg 342w');
  expect(posterSrcSet(null)).toBeUndefined();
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

test('getLanguageName spells out the language, or returns null for unknown codes', () => {
  expect(getLanguageName('en')).toBe('English');
  expect(getLanguageName('not a code')).toBeNull();
  expect(getLanguageName(undefined)).toBeNull();
});
