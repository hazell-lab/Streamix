import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import useProfileStorage from '../hooks/useProfileStorage';
import { isProgressEntry, toListItem } from '../utils/helpers';
import { PROFILE_KEYS } from '../utils/profileData';
import type { MediaItem, MediaType, ProgressEntry } from '../types/tmdb';

interface WatchProgressContextValue {
  /** Unfinished titles, the most recently watched first. */
  entries: ProgressEntry[];
  getEntry: (id: number, mediaType: MediaType) => ProgressEntry | undefined;
  saveProgress: (item: MediaItem, mediaType: MediaType, time: number, duration: number) => void;
  removeProgress: (id: number, mediaType: MediaType) => void;
}

const WatchProgressContext = createContext<WatchProgressContextValue | null>(null);
const MAX_ENTRIES = 20;

// Opening something by mistake shouldn't put it in Continue Watching...
const STARTED_SECONDS = 5;
// ...and stopping in the last moments counts as finished.
const FINISHED_SHARE = 0.95;

const readEntries = (stored: unknown) => (Array.isArray(stored) ? stored.filter(isProgressEntry) : []);
const isSame = (entry: ProgressEntry, id: number, mediaType: MediaType) =>
  entry.item.id === id && entry.item.media_type === mediaType;

export function WatchProgressProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useProfileStorage(PROFILE_KEYS.progress);
  const entries = useMemo(() => readEntries(stored), [stored]);

  const removeProgress = useCallback(
    (id: number, mediaType: MediaType) =>
      setStored((previous: unknown) => readEntries(previous).filter((entry) => !isSame(entry, id, mediaType))),
    [setStored],
  );

  const saveProgress = useCallback(
    (item: MediaItem, mediaType: MediaType, time: number, duration: number) => {
      if (duration <= 0 || time < STARTED_SECONDS) return;
      if (time / duration >= FINISHED_SHARE) {
        removeProgress(item.id, mediaType);
        return;
      }
      const entry: ProgressEntry = { item: toListItem({ ...item, media_type: mediaType }), time, duration };
      setStored((previous: unknown) =>
        [entry, ...readEntries(previous).filter((other) => !isSame(other, item.id, mediaType))].slice(0, MAX_ENTRIES),
      );
    },
    [setStored, removeProgress],
  );

  const getEntry = useCallback(
    (id: number, mediaType: MediaType) => entries.find((entry) => isSame(entry, id, mediaType)),
    [entries],
  );

  const value = useMemo(
    () => ({ entries, getEntry, saveProgress, removeProgress }),
    [entries, getEntry, saveProgress, removeProgress],
  );

  return <WatchProgressContext.Provider value={value}>{children}</WatchProgressContext.Provider>;
}

export function useWatchProgress(): WatchProgressContextValue {
  const context = useContext(WatchProgressContext);
  if (!context) throw new Error('useWatchProgress must be used inside <WatchProgressProvider>');
  return context;
}
