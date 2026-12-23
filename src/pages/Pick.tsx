import { useEffect, useMemo, useState } from 'react';
import { Shuffle } from 'lucide-react';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSkeleton from '../components/LoadingSkeleton';
import MovieCard from '../components/MovieCard';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import { getMoviesForMood } from '../services/tmdb';
import { hasImage, shuffle } from '../utils/helpers';

// "|" means "any of these genres" to TMDB.
const MOODS = [
  { label: 'Funny', genres: '35' },
  { label: 'Exciting', genres: '28|12' },
  { label: 'Scary', genres: '27' },
  { label: 'Emotional', genres: '18|10749' },
  { label: 'Mind-bending', genres: '878|9648' },
  { label: 'For the family', genres: '10751' },
];

const LENGTHS = [
  { label: 'Under 90 minutes', minutes: 90 },
  { label: 'Under 2 hours', minutes: 120 },
  { label: 'Any length', minutes: null },
];

const HAND = 3;

interface ChoiceProps<T extends { label: string }> {
  legend: string;
  options: T[];
  selected: T | null;
  onSelect: (option: T) => void;
}

function Choice<T extends { label: string }>({ legend, options, selected, onSelect }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={option === selected}
            onClick={() => onSelect(option)}
            className={`rounded-full border px-5 py-2.5 text-sm font-medium transition duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
              option === selected
                ? 'border-brand bg-brand text-white'
                : 'border-white/15 bg-white/5 text-white/70 hover:border-white/40 hover:text-white'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// Two quick questions, then three movies instead of an endless list.
export default function Pick() {
  usePageTitle('Pick for me');

  const [mood, setMood] = useState<(typeof MOODS)[number] | null>(null);
  const [length, setLength] = useState<(typeof LENGTHS)[number]>(LENGTHS[2]);
  const [round, setRound] = useState(0);

  const { data, loading, error, refetch } = useFetch(
    mood ? () => getMoviesForMood(mood.genres, length.minutes) : null,
    [mood, length],
  );

  // One shuffled deck per answer, so nothing repeats until every movie has been shown.
  const deck = useMemo(() => shuffle((data ?? []).filter(hasImage)), [data]);
  useEffect(() => setRound(0), [data]);

  const rounds = Math.max(1, Math.floor(deck.length / HAND));
  const start = (round % rounds) * HAND;
  const hand = deck.slice(start, start + HAND);

  return (
    <main className="page-x min-h-[70vh] pb-8 pt-24 sm:pt-28">
      <h1 className="font-display text-5xl tracking-wide sm:text-6xl">Pick for me</h1>
      <p className="mt-1 text-white/60">Choose a mood and get three well-rated movies.</p>

      <div className="mt-8 space-y-7">
        <Choice legend="What are you in the mood for?" options={MOODS} selected={mood} onSelect={setMood} />
        <Choice legend="How much time do you have?" options={LENGTHS} selected={length} onSelect={setLength} />
      </div>

      <div className="mt-10" aria-live="polite">
        {mood && loading && (
          <div className="max-w-3xl"><LoadingSkeleton variant="grid" count={HAND} /></div>
        )}
        {error && <ErrorMessage title="Couldn't find movies" message={error} onRetry={refetch} />}
        {mood && data && hand.length === 0 && (
          <p className="text-white/70">Nothing fits both answers. Try a longer time or another mood.</p>
        )}
        {hand.length > 0 && (
          <>
            <ul key={`${start}-${hand[0].id}`} className="grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
              {hand.map((movie, index) => (
                <li key={movie.id} className="animate-deal" style={{ animationDelay: `${index * 120}ms` }}>
                  <MovieCard item={movie} mediaType="movie" variant="poster" />
                </li>
              ))}
            </ul>
            {rounds > 1 && (
              <button type="button" onClick={() => setRound((value) => value + 1)} className="btn btn-primary mt-8">
                <Shuffle className="h-5 w-5" aria-hidden="true" />
                Show three others
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}
