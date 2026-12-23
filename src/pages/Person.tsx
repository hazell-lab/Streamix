import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import LazyImage from '../components/LazyImage';
import LoadingSkeleton from '../components/LoadingSkeleton';
import MovieGrid from '../components/MovieGrid';
import useFetch from '../hooks/useFetch';
import usePageTitle from '../hooks/usePageTitle';
import { getPerson } from '../services/tmdb';
import { formatDate, getKnownFor, imageUrl } from '../utils/helpers';

const FIRST_TITLES = 18;
const LONG_BIOGRAPHY = 500;

// /person/:id - who they are and what they are best known for.
export default function Person() {
  const { id = '' } = useParams<{ id: string }>();
  const { data: person, loading, error, refetch } = useFetch(() => getPerson(id), [id]);
  const [showBio, setShowBio] = useState(false);
  const [showAll, setShowAll] = useState(false);

  usePageTitle(person?.name ?? '');

  if (loading) return <main><LoadingSkeleton variant="details" /></main>;

  if (error || !person) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center pt-20">
        <ErrorMessage title="Couldn't load this person" message={error} onRetry={refetch} />
        <Link to="/" className="btn btn-secondary mt-2">Back to Home</Link>
      </main>
    );
  }

  const titles = getKnownFor(person);
  const biography = person.biography?.trim();
  const isLong = (biography?.length ?? 0) > LONG_BIOGRAPHY;
  const born = [formatDate(person.birthday), person.place_of_birth].filter(Boolean).join(', ');

  return (
    <main className="page-x pb-8 pt-24 sm:pt-28">
      <div className="grid gap-8 md:grid-cols-[220px,1fr] md:gap-10">
        <LazyImage
          src={imageUrl(person.profile_path, 'w500')}
          alt={person.name}
          className="mx-auto aspect-[2/3] w-44 self-start rounded-xl shadow-2xl shadow-black ring-1 ring-white/10 md:w-full"
          loading="eager"
        />
        <div className="space-y-4">
          <h1 className="font-display text-5xl leading-none tracking-wide sm:text-6xl lg:text-7xl">{person.name}</h1>
          <dl className="space-y-1 text-sm text-white/80">
            {born && <div><dt className="inline text-white/50">Born </dt><dd className="inline">{born}</dd></div>}
            {person.deathday && (
              <div><dt className="inline text-white/50">Died </dt><dd className="inline">{formatDate(person.deathday)}</dd></div>
            )}
          </dl>
          <p className={`max-w-3xl whitespace-pre-line leading-relaxed text-white/85 ${isLong && !showBio ? 'line-clamp-6' : ''}`}>
            {biography || `TMDB doesn't have a biography for ${person.name} yet.`}
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => setShowBio((open) => !open)}
              aria-expanded={showBio}
              className="py-1 text-sm font-semibold underline underline-offset-4 transition hover:text-white/80"
            >
              {showBio ? 'Show less' : 'Read full biography'}
            </button>
          )}
        </div>
      </div>

      {titles.length > 0 && (
        <section className="mt-12" aria-label="Known for">
          <h2 className="mb-5 text-lg font-bold sm:text-xl md:text-2xl">Known For</h2>
          <MovieGrid items={showAll ? titles : titles.slice(0, FIRST_TITLES)} />
          {!showAll && titles.length > FIRST_TITLES && (
            <div className="mt-10 flex justify-center">
              <button type="button" onClick={() => setShowAll(true)} className="btn btn-secondary">
                Show all {titles.length} titles
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
