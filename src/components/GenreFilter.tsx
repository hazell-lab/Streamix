import { useEffect, useRef } from 'react';
import type { Genre } from '../types/tmdb';

interface GenreFilterProps {
  genres?: Genre[];
  selected: number | null;
  onSelect: (genreId: number | null) => void;
  loading?: boolean;
}

// Horizontally scrollable genre chips. `selected` is a genre id or null ("All").
export default function GenreFilter({ genres = [], selected, onSelect, loading = false }: GenreFilterProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // On phones the chips scroll sideways: bring the chosen one into view.
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (list && chip) list.scrollLeft = chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2;
  }, [selected, loading]);

  if (loading) {
    return (
      <div className="flex gap-2 overflow-hidden" aria-busy="true" aria-label="Loading genres">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="skeleton h-11 w-24 shrink-0 rounded-lg" />
        ))}
      </div>
    );
  }

  const chipClass = (active: boolean) =>
    `min-h-11 shrink-0 rounded-lg border px-4 font-semibold transition-colors outline-offset-[-3px] ${
      active
        ? 'border-chalk bg-chalk text-velvet'
        : 'border-velvet-line text-haze hover:border-haze hover:text-chalk'
    }`;

  return (
    <div ref={listRef} className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Filter by genre">
      <button type="button" onClick={() => onSelect(null)} aria-pressed={selected == null} className={chipClass(selected == null)}>
        All
      </button>
      {genres.map((genre) => (
        <button
          key={genre.id}
          type="button"
          onClick={() => onSelect(genre.id)}
          aria-pressed={selected === genre.id}
          className={chipClass(selected === genre.id)}
        >
          {genre.name}
        </button>
      ))}
    </div>
  );
}
