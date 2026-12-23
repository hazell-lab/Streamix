import type {
  ImageSize,
  ListItem,
  MediaItem,
  MediaType,
  PersonDetails,
  ProviderGroup,
  Video,
  WatchOffers,
} from '../types/tmdb';

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// Shared width classes so skeleton rows and real rows line up perfectly.
export const ROW_CARD_WIDTH = 'w-[44vw] sm:w-[30vw] md:w-[22vw] lg:w-[17vw] xl:w-[14vw]';

// The same widths for the <img sizes> attribute, so the browser downloads an image that fits.
export const ROW_IMAGE_SIZES =
  '(min-width: 1280px) 14vw, (min-width: 1024px) 17vw, (min-width: 768px) 22vw, (min-width: 640px) 30vw, 44vw';
export const GRID_IMAGE_SIZES =
  '(min-width: 1280px) 16vw, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw';

// Helpers that read a title accept partial or missing data, because TMDB
// fields are often absent.
type MaybeItem = Partial<MediaItem> | null | undefined;

export function imageUrl(path: string | null | undefined, size: ImageSize = 'w500'): string | null {
  return path ? `${IMAGE_BASE_URL}/${size}${path}` : null;
}

// Widths to offer the browser. All of them keep the image's own proportions.
export const POSTER_WIDTHS = [185, 342, 500];
export const CARD_BACKDROP_WIDTHS = [300, 500, 780];
export const BACKDROP_WIDTHS = [780, 1280];

export function imageSrcSet(path: string | null | undefined, widths: number[]): string | undefined {
  if (!path) return undefined;
  return widths.map((width) => `${IMAGE_BASE_URL}/w${width}${path} ${width}w`).join(', ');
}

// Today's date (or another one) as "YYYY-MM-DD" in the visitor's own time zone.
export function toIsoDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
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

// Deterministic fake progress (15-84%) for the "Continue Watching" mock row.
export function pseudoProgress(id: number | string): number {
  return (((Number(id) || 0) * 37) % 70) + 15;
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

/* ---------- Where to watch ---------- */

// The visitor's country from their browser language ("en-MY" -> "MY").
export function getBrowserRegion(languages: readonly string[] = navigator.languages): string {
  for (const language of languages) {
    const region = /-([A-Z]{2})\b/.exec(language)?.[1];
    if (region) return region;
  }
  return 'US';
}

export function getRegionName(code: string): string {
  try {
    return new Intl.DisplayNames('en', { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

// Turns TMDB's offer types into the groups people recognise, leaving out empty ones.
export function groupProviders(offers: WatchOffers | undefined): ProviderGroup[] {
  if (!offers) return [];
  const free = [...(offers.free ?? []), ...(offers.ads ?? [])];
  return [
    { label: 'Included with', providers: offers.flatrate ?? [] },
    {
      label: 'Free on',
      providers: free.filter((one, index) => free.findIndex((other) => other.provider_id === one.provider_id) === index),
    },
    { label: 'Rent from', providers: offers.rent ?? [] },
    { label: 'Buy from', providers: offers.buy ?? [] },
  ].filter((group) => group.providers.length > 0);
}

/* ---------- People ---------- */

const NEWS_AND_TALK_SHOWS = [10763, 10767];

// Best-known titles first. Actors get their roles, directors and writers their crew work.
export function getKnownFor(person: PersonDetails): MediaItem[] {
  const { cast = [], crew = [] } = person.combined_credits ?? {};
  const acts = !person.known_for_department || person.known_for_department === 'Acting';
  const [main, other] = acts ? [cast, crew] : [crew, cast];
  const credits = main.length > 0 ? main : other;
  // Guest spots on talk shows would otherwise crowd out the actual work.
  const work = credits.filter(
    (item) => hasImage(item) && !item.genre_ids?.some((id) => NEWS_AND_TALK_SHOWS.includes(id)),
  );
  return uniqueById(work).sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0));
}

// A shuffled copy (Fisher-Yates), leaving the original alone.
export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
