// Everything Streamix remembers separately for each profile.
export const PROFILE_KEYS = {
  myList: 'streamix:my-list',
  recentlyViewed: 'streamix:recently-viewed',
  progress: 'streamix:progress',
} as const;

export type ProfileKey = (typeof PROFILE_KEYS)[keyof typeof PROFILE_KEYS];

// The first profile always exists, so there is always someone to watch as.
export const MAIN_ID = 'main';

// The first profile uses the plain keys, so lists saved before profiles existed still belong to it.
export const getProfileKey = (key: ProfileKey, profileId: string) => (profileId === MAIN_ID ? key : `${key}:${profileId}`);

export function deleteProfileData(profileId: string) {
  try {
    Object.values(PROFILE_KEYS).forEach((key) => window.localStorage.removeItem(getProfileKey(key, profileId)));
  } catch {
    // Storage blocked - then nothing was saved either.
  }
}
