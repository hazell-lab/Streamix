export type AvatarId = 'premiere' | 'alien' | 'ghost' | 'ninja' | 'robot' | 'popcorn' | 'vampire' | 'cat';

export interface Profile {
  id: string;
  name: string;
  avatar: AvatarId;
}
