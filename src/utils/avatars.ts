import type { AvatarId } from '../types/profile';

// What each profile picture is called, in the order the picker shows them.
export const AVATAR_LABELS: Record<AvatarId, string> = {
  premiere: '3D glasses',
  alien: 'Alien',
  ghost: 'Ghost',
  ninja: 'Ninja',
  robot: 'Robot',
  popcorn: 'Popcorn',
  vampire: 'Vampire',
  cat: 'Cat',
};

export const AVATAR_IDS = Object.keys(AVATAR_LABELS) as AvatarId[];
