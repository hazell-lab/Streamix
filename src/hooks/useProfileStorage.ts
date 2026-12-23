import useLocalStorage from './useLocalStorage';
import { useProfiles } from '../context/ProfilesContext';
import { MAIN_ID, getProfileKey, type ProfileKey } from '../utils/profileData';

// useLocalStorage for the profile that is watching. Stored as `unknown`, so callers validate it.
export default function useProfileStorage(key: ProfileKey) {
  const { active } = useProfiles();
  return useLocalStorage<unknown>(getProfileKey(key, active?.id ?? MAIN_ID), []);
}
