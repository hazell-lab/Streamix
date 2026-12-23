import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { AVATAR_IDS } from '../utils/avatars';
import type { Profile } from '../types/profile';

interface ProfilesContextValue {
  profiles: Profile[];
  /** Who is watching in this tab, or null until someone is chosen. */
  active: Profile | null;
  choose: (id: string) => void;
  add: (details: Omit<Profile, 'id'>) => void;
  update: (profile: Profile) => void;
  remove: (id: string) => void;
}

const ProfilesContext = createContext<ProfilesContextValue | null>(null);
const STORAGE_KEY = 'streamix:profiles';
const ACTIVE_KEY = 'streamix:active-profile';

export const MAX_PROFILES = 5;
export const NAME_LENGTH = 16;

// The first profile always exists, so there is always someone to watch as.
export const MAIN_ID = 'main';
const MAIN_PROFILE: Profile = { id: MAIN_ID, name: 'Me', avatar: 'premiere' };

function isProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) return false;
  const { id, name, avatar } = value as Partial<Profile>;
  return typeof id === 'string' && typeof name === 'string' && name !== '' && AVATAR_IDS.some((known) => known === avatar);
}

function readProfiles(stored: unknown): Profile[] {
  const valid = Array.isArray(stored) ? stored.filter(isProfile) : [];
  return valid.some((profile) => profile.id === MAIN_ID) ? valid : [MAIN_PROFILE, ...valid];
}

// Kept per tab, so two people can use two tabs, and a new visit asks again.
function readActiveId(): string | null {
  try {
    return window.sessionStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function ProfilesProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useLocalStorage<unknown>(STORAGE_KEY, [MAIN_PROFILE]);
  const [activeId, setActiveId] = useState(readActiveId);
  const profiles = useMemo(() => readProfiles(stored), [stored]);
  const active = profiles.find((profile) => profile.id === activeId) ?? null;

  const choose = useCallback((id: string) => {
    setActiveId(id);
    try {
      window.sessionStorage.setItem(ACTIVE_KEY, id);
    } catch {
      // Storage blocked - the choice still lasts until the page is reloaded.
    }
  }, []);

  const add = useCallback(
    (details: Omit<Profile, 'id'>) =>
      setStored((previous: unknown) => {
        const list = readProfiles(previous);
        return list.length < MAX_PROFILES ? [...list, { ...details, id: `p${Date.now().toString(36)}` }] : list;
      }),
    [setStored],
  );

  const update = useCallback(
    (profile: Profile) =>
      setStored((previous: unknown) => readProfiles(previous).map((other) => (other.id === profile.id ? profile : other))),
    [setStored],
  );

  const remove = useCallback(
    (id: string) => {
      if (id === MAIN_ID) return;
      setStored((previous: unknown) => readProfiles(previous).filter((profile) => profile.id !== id));
    },
    [setStored],
  );

  const value = useMemo(
    () => ({ profiles, active, choose, add, update, remove }),
    [profiles, active, choose, add, update, remove],
  );

  return <ProfilesContext.Provider value={value}>{children}</ProfilesContext.Provider>;
}

export function useProfiles(): ProfilesContextValue {
  const context = useContext(ProfilesContext);
  if (!context) throw new Error('useProfiles must be used inside <ProfilesProvider>');
  return context;
}
