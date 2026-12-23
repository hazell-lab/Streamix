import type { ImageSize, ListItem, MediaItem, MediaType, Video } from '../types/tmdb';

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// Shared width classes so skeleton rows and real rows line up perfectly.
export const ROW_CARD_WIDTH = 'w-36 sm:w-40 lg:w-44';

// Shared by the poster grid and its loading state.
export const GRID_CLASSES =
  'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5 xl:grid-cols-6';

// Helpers that read a title accept partial or missing data, because TMDB
// fields are often absent.
type MaybeItem = Partial<MediaItem> | null | undefined;

export function imageUrl(path: string | null | undefined, size: ImageSize = 'w500'): string | null {
  return path ? `${IMAGE_BASE_URL}/${size}${path}` : null;
}

// Lets the browser pick the smallest poster that still looks sharp.
export function posterSrcSet(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  return [185, 342, 500].map((width) => `${IMAGE_BASE_URL}/w${width}${path} ${width}w`).join(', ');
}

export function backdropSrcSet(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  return [780, 1280].map((width) => `${IMAGE_BASE_URL}/w${width}${path} ${width}w`).join(', ');
}

export function getTitle(item: MaybeItem): string {
  return item?.title || item?.name || item?.original_title || item?.original_name || 'Untitled';
}

export function getReleaseDate(item: MaybeItem): string {
  return item?.release_date || item?.first_air_date || '';
}

export function getYear(item: MaybeItem): string {
  const date = getReleaseDate(item);
  return date ? date.slice(0, 4) : 'TBA';
}

export function getRating(item: MaybeItem): string | null {
  const value = Number(item?.vote_average);
  return Number.isFinite(value) && value > 0 ? value.toFixed(1) : null;
}

export function getMediaType(item: MaybeItem, fallback: MediaType = 'movie'): MediaType {
  const type = item?.media_type;
  return type === 'tv' || type === 'movie' ? type : fallback;
}

export function hasImage(item: MaybeItem): boolean {
  return Boolean(item?.poster_path || item?.backdrop_path);
}

export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours ? `${hours}h ${mins}m` : `${mins}m`;
}

// "en" -> "English". TMDB has a few codes that are not real languages (e.g. "xx").
export function getLanguageName(code: string | undefined): string | null {
  if (!code) return null;
  try {
    const name = new Intl.DisplayNames('en', { type: 'language', fallback: 'none' }).of(code);
    return name ?? null;
  } catch {
    return null;
  }
}

export interface EndTime {
  clock: string; // "23:14", or "11:14" where the clock has 12 hours
  period: string; // "PM", or '' on a 24-hour clock
}

// What time a film ends if it starts now, written the way the visitor's locale writes times.
export function getEndTime(minutes: number, now: Date, locale?: string): EndTime {
  const end = new Date(now.getTime() + minutes * 60_000);
  const parts = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).formatToParts(end);
  const period = parts.find((part) => part.type === 'dayPeriod')?.value ?? '';
  const clock = parts
    .filter((part) => part.type !== 'dayPeriod')
    .map((part) => part.value)
    .join('')
    .trim();
  return { clock, period };
}

// "tonight" covers the evening and the small hours.
export function getDayPart(now: Date): 'this morning' | 'this afternoon' | 'tonight' {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'this morning';
  if (hour >= 12 && hour < 17) return 'this afternoon';
  return 'tonight';
}

// TMDB dates are plain "YYYY-MM-DD" strings, so compare them with the local date.
export function toIsoDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Keep only the fields we need before saving to LocalStorage.
export function toListItem(item: MediaItem, mediaType?: MediaType): ListItem {
  return {
    id: item.id,
    media_type: getMediaType(item, mediaType),
    title: item.title,
    name: item.name,
    poster_path: item.poster_path ?? null,
    backdrop_path: item.backdrop_path ?? null,
    vote_average: item.vote_average ?? 0,
    release_date: item.release_date,
    first_air_date: item.first_air_date,
  };
}

// Type guard: LocalStorage can contain anything, so check each saved entry
// before treating it as a ListItem.
export function isListItem(value: unknown): value is ListItem {
  if (typeof value !== 'object' || value === null) return false;
  const entry = value as Partial<ListItem>;
  return typeof entry.id === 'number' && (entry.media_type === 'movie' || entry.media_type === 'tv');
}

// Choose the best YouTube video for the trailer modal.
export function pickTrailer(videos: Video[] = []): Video | null {
  const youtube = videos.filter((video) => video.site === 'YouTube' && video.key);
  return (
    youtube.find((video) => video.type === 'Trailer' && video.official) ||
    youtube.find((video) => video.type === 'Trailer') ||
    youtube.find((video) => video.type === 'Teaser') ||
    youtube[0] ||
    null
  );
}

// Generic: works for any list of objects with an `id` (and optional media_type),
// and returns the same type it was given.
export function uniqueById<T extends { id: number; media_type?: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.media_type || ''}-${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// In TypeScript a caught error is `unknown` (anything can be thrown),
// so narrow it before reading `.message`.
export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
