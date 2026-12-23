import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Pencil, Plus } from 'lucide-react';
import Avatar from '../components/Avatar';
import { MAX_PROFILES, NAME_LENGTH, useProfiles } from '../context/ProfilesContext';
import usePageTitle from '../hooks/usePageTitle';
import { AVATAR_IDS, AVATAR_LABELS } from '../utils/avatars';
import { MAIN_ID } from '../utils/profileData';
import type { Profile } from '../types/profile';

const tileClass = 'group flex w-28 flex-col items-center gap-3 rounded-lg outline-none sm:w-36 lg:w-40';
const pictureClass =
  'relative block aspect-square w-full overflow-hidden rounded-lg transition duration-200 group-hover:scale-105 group-hover:ring-4 group-hover:ring-white group-focus-visible:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-white group-active:scale-95';
const nameClass =
  'w-full truncate text-center text-base text-white/70 transition-colors group-hover:text-white group-focus-visible:text-white sm:text-lg';

/** The "Who's watching?" screen, where profiles are also added, changed and deleted. */
export default function Profiles() {
  const { profiles, choose, add, update, remove } = useProfiles();
  const navigate = useNavigate();
  const location = useLocation();
  const [managing, setManaging] = useState(location.state?.manage === true);
  const [editing, setEditing] = useState<Profile | 'new' | null>(null);

  const title = editing === 'new' ? 'Add a profile' : editing ? 'Edit profile' : managing ? 'Manage profiles' : "Who's watching?";
  usePageTitle(title);

  const pick = (profile: Profile) => {
    if (managing) {
      setEditing(profile);
      return;
    }
    choose(profile.id);
    // Someone who followed a link to a movie goes on to that movie.
    if (location.pathname === '/profiles') navigate('/');
  };

  return (
    <main className="flex min-h-[100dvh] flex-col bg-surface">
      <p className="page-x py-5 font-display text-3xl tracking-[0.08em] text-brand sm:text-4xl">STREAMIX</p>

      {editing ? (
        <ProfileForm
          key={editing === 'new' ? 'new' : editing.id}
          title={title}
          profile={editing === 'new' ? null : editing}
          others={profiles.filter((profile) => profile !== editing)}
          onCancel={() => setEditing(null)}
          onSave={(details) => {
            if (editing === 'new') add(details);
            else update({ ...details, id: editing.id });
            setEditing(null);
          }}
          onDelete={
            editing !== 'new' && editing.id !== MAIN_ID
              ? () => {
                  remove(editing.id);
                  setEditing(null);
                }
              : undefined
          }
        />
      ) : (
        <div className="page-x flex flex-1 animate-fade-in flex-col items-center justify-center pb-24">
          <h1 className="text-center text-3xl font-bold sm:text-5xl">{title}</h1>

          <ul className="mt-10 flex max-w-5xl flex-wrap justify-center gap-x-5 gap-y-8 sm:mt-14 sm:gap-x-8">
            {profiles.map((profile, index) => (
              <li key={profile.id} className="animate-rise" style={{ animationDelay: `${index * 60}ms` }}>
                <button
                  type="button"
                  onClick={() => pick(profile)}
                  aria-label={managing ? `Edit ${profile.name}` : `Watch as ${profile.name}`}
                  className={tileClass}
                >
                  <span className={pictureClass}>
                    <Avatar id={profile.avatar} className="h-full w-full" />
                    {managing && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/60">
                        <Pencil className="h-9 w-9" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className={nameClass}>{profile.name}</span>
                </button>
              </li>
            ))}
            {profiles.length < MAX_PROFILES && (
              <li className="animate-rise" style={{ animationDelay: `${profiles.length * 60}ms` }}>
                <button type="button" onClick={() => setEditing('new')} className={tileClass}>
                  <span className={`${pictureClass} bg-surface-card`}>
                    <Plus className="absolute inset-0 m-auto h-14 w-14 text-white/60 transition-colors group-hover:text-white" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className={nameClass}>Add profile</span>
                </button>
              </li>
            )}
          </ul>

          <button type="button" onClick={() => setManaging(!managing)} className={`btn mt-14 ${managing ? 'btn-primary' : 'btn-secondary'}`}>
            {managing ? 'Done' : 'Manage profiles'}
          </button>
        </div>
      )}
    </main>
  );
}

interface ProfileFormProps {
  title: string;
  profile: Profile | null;
  others: Profile[];
  onSave: (details: Omit<Profile, 'id'>) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

function ProfileForm({ title, profile, others, onSave, onCancel, onDelete }: ProfileFormProps) {
  const [name, setName] = useState(profile?.name ?? '');
  // Start a new profile on a character nobody has yet.
  const [avatar, setAvatar] = useState(
    () => profile?.avatar ?? AVATAR_IDS.find((id) => others.every((other) => other.avatar !== id)) ?? AVATAR_IDS[0],
  );
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) setError('Enter a name for this profile.');
    else if (others.some((other) => other.name.toLowerCase() === clean.toLowerCase())) setError(`There is already a profile called ${clean}.`);
    else onSave({ name: clean, avatar });
  };

  if (confirming && profile && onDelete) {
    return (
      <div className="page-x mx-auto flex w-full max-w-xl flex-1 animate-fade-in flex-col items-center justify-center pb-24 text-center">
        <Avatar id={profile.avatar} className="w-28 rounded-lg" />
        <h1 className="mt-6 text-2xl font-bold sm:text-3xl">Delete {profile.name}?</h1>
        <p className="mt-3 text-white/70">This profile's My List and watch history will be deleted from this browser. You can't undo this.</p>
        <div className="mt-8 flex gap-3">
          <button type="button" autoFocus onClick={() => setConfirming(false)} className="btn btn-secondary">Keep profile</button>
          <button type="button" onClick={onDelete} className="btn btn-brand">Delete profile</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="page-x mx-auto flex w-full max-w-3xl flex-1 animate-fade-in flex-col justify-center pb-24">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>

      <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:gap-8">
        <Avatar id={avatar} className="w-28 shrink-0 self-start rounded-lg sm:w-40" />
        <div className="min-w-0 flex-1">
          <label htmlFor="profile-name" className="text-sm font-medium text-white/80">Name</label>
          <input
            id="profile-name"
            autoFocus
            autoComplete="off"
            maxLength={NAME_LENGTH}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'profile-name-error' : undefined}
            className="mt-2 w-full rounded-md border border-white/40 bg-surface-raised px-4 py-3 text-lg outline-none transition focus:border-white focus:ring-1 focus:ring-white"
          />
          {error && <p id="profile-name-error" role="alert" className="mt-2 text-sm text-red-300">{error}</p>}

          <fieldset className="mt-6">
            <legend className="text-sm font-medium text-white/80">Picture</legend>
            <div className="mt-2 grid grid-cols-4 gap-3 sm:max-w-sm">
              {AVATAR_IDS.map((id) => (
                <label key={id} className="cursor-pointer">
                  <input type="radio" name="avatar" value={id} checked={avatar === id} onChange={() => setAvatar(id)} className="peer sr-only" />
                  <Avatar
                    id={id}
                    className="w-full rounded-md opacity-60 transition hover:opacity-100 peer-checked:opacity-100 peer-checked:ring-[3px] peer-checked:ring-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white"
                  />
                  <span className="sr-only">{AVATAR_LABELS[id]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary">Save</button>
        <button type="button" onClick={onCancel} className="btn btn-secondary">Cancel</button>
        {onDelete && (
          <button type="button" onClick={() => setConfirming(true)} className="btn text-red-300 hover:bg-white/10 sm:ml-auto">Delete profile</button>
        )}
      </div>
    </form>
  );
}
