import type { ReactNode } from 'react';
import type { AvatarId } from '../types/profile';

const INK = '#14141a';

interface AvatarArt {
  background: string;
  art: ReactNode;
}

// One character per film genre, drawn on a 100 x 100 square.
const AVATARS: Record<AvatarId, AvatarArt> = {
  premiere: {
    background: '#e50914',
    art: (
      <>
        <path d="M12 36h76v10c0 13-7 20-18 20-10 0-15-7-20-16-5 9-10 16-20 16-11 0-18-7-18-20z" fill="#fff" />
        <path d="M19 42h26c0 11-5 18-14 18-8 0-12-6-12-18z" fill="#2dd4e8" />
        <path d="M55 42h26c0 12-4 18-12 18-9 0-14-7-14-18z" fill={INK} />
        <path d="M34 76q16 12 32 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  alien: {
    background: '#12664f',
    art: (
      <>
        <path d="M50 14c23 0 36 14 36 32 0 22-21 42-36 42S14 68 14 46c0-18 13-32 36-32z" fill="#8ee06a" />
        <ellipse cx="33" cy="50" rx="13" ry="8" transform="rotate(28 33 50)" fill={INK} />
        <ellipse cx="67" cy="50" rx="13" ry="8" transform="rotate(-28 67 50)" fill={INK} />
        <circle cx="29" cy="46" r="2.5" fill="#fff" />
        <circle cx="63" cy="49" r="2.5" fill="#fff" />
        <path d="M43 73q7 5 14 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
  },
  ghost: {
    background: '#4b3f8f',
    art: (
      <>
        <path d="M20 100V48c0-19 13-32 30-32s30 13 30 32v52l-10-9-10 9-10-9-10 9-10-9z" fill="#f4f1ff" />
        <ellipse cx="39" cy="48" rx="5.5" ry="8" fill={INK} />
        <ellipse cx="61" cy="48" rx="5.5" ry="8" fill={INK} />
        <ellipse cx="50" cy="67" rx="6" ry="8" fill={INK} />
      </>
    ),
  },
  ninja: {
    background: '#f2a516',
    art: (
      <>
        <path d="M80 34l18-10-4 14 6 10-20-4z" fill="#c8102e" />
        <circle cx="50" cy="52" r="36" fill={INK} />
        <path d="M16 42q34-10 68 0v-9q-34-11-68 0z" fill="#c8102e" />
        <path d="M18 47q32-7 64 0v13q-32 7-64 0z" fill="#f6cfa6" />
        <path d="M27 48l16 5M73 48l-16 5" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="37" cy="56" r="3.5" fill={INK} />
        <circle cx="63" cy="56" r="3.5" fill={INK} />
      </>
    ),
  },
  robot: {
    background: '#1f6fd6',
    art: (
      <>
        <path d="M50 26V12" stroke="#dbe6f5" strokeWidth="5" />
        <circle cx="50" cy="11" r="6" fill="#ffd23f" />
        <rect x="8" y="46" width="84" height="18" rx="5" fill="#9db4d3" />
        <rect x="17" y="26" width="66" height="58" rx="10" fill="#dbe6f5" />
        <rect x="25" y="37" width="50" height="19" rx="9.5" fill={INK} />
        <circle cx="38" cy="46.5" r="5" fill="#2dd4e8" />
        <circle cx="62" cy="46.5" r="5" fill="#2dd4e8" />
        <path d="M35 70h30M43 65v10M50 65v10M57 65v10" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  popcorn: {
    background: '#ff7a59',
    art: (
      <>
        <g fill="#fff3c9">
          <circle cx="30" cy="33" r="12" />
          <circle cx="47" cy="24" r="13" />
          <circle cx="66" cy="29" r="12" />
          <circle cx="74" cy="39" r="9" />
          <circle cx="50" cy="38" r="13" />
        </g>
        <path d="M18 42h64l-8 58H26z" fill="#fff" />
        <path d="M18 42h13l3 58h-8zM69 42h13l-8 58h-8z" fill="#c8102e" />
        <circle cx="42" cy="62" r="4" fill={INK} />
        <circle cx="58" cy="62" r="4" fill={INK} />
        <path d="M42 73q8 8 16 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
  },
  vampire: {
    background: '#7a1230',
    art: (
      <>
        <path d="M0 100l10-42 26 28h28l26-28 10 42z" fill={INK} />
        <path d="M22 40c0-16 12-26 28-26s28 10 28 26v14c0 18-14 32-28 32S22 72 22 54z" fill="#e9e4ee" />
        <path d="M20 46c-2-24 12-36 30-36s32 12 30 36c-4-10-10-16-16-17L50 43 36 29c-6 1-12 7-16 17z" fill={INK} />
        <circle cx="39" cy="54" r="3.8" fill="#e50914" />
        <circle cx="61" cy="54" r="3.8" fill="#e50914" />
        <path d="M38 67h24" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M42 68l3 7 3-7zM52 68l3 7 3-7z" fill="#fff" stroke={INK} strokeWidth="1" />
      </>
    ),
  },
  cat: {
    background: '#0f8b8d',
    art: (
      <>
        <path d="M17 16l22 16h22l22-16v40c0 19-15 32-33 32S17 75 17 56z" fill="#ffb347" />
        <path d="M23 27l11 8-11 9zM77 27l-11 8 11 9z" fill="#ff7a59" />
        <path d="M44 32h12l-6 13z" fill="#d9822b" />
        <ellipse cx="36" cy="54" rx="5" ry="7" fill={INK} />
        <ellipse cx="64" cy="54" rx="5" ry="7" fill={INK} />
        <path d="M46 64h8l-4 5z" fill={INK} />
        <path d="M40 71q5 5 10-2 5 7 10 2" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M8 60l16 3M8 71l16-2M92 60l-16 3M92 71l-16-2" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
};

// Decorative: the profile's name or the picker's label always sits next to it.
export default function Avatar({ id, className = '' }: { id: AvatarId; className?: string }) {
  const { background, art } = AVATARS[id];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" fill={background} />
      {art}
    </svg>
  );
}
