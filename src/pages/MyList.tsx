import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import MovieGrid from '../components/MovieGrid';
import usePageTitle from '../hooks/usePageTitle';
import { useMyList } from '../context/MyListContext';

export default function MyList() {
  usePageTitle('My List');
  const { items, clearList } = useMyList();

  const handleClear = () => {
    if (window.confirm('Remove everything from My List?')) clearList();
  };

  return (
    <main className="min-h-[70vh] pt-6 lg:pt-8">
      <div className="page-x space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="page-title">My List</h1>
            {items.length > 0 && (
              <p className="mt-2 text-lg text-haze">
                {items.length} saved title{items.length === 1 ? '' : 's'}
              </p>
            )}
          </div>

          {items.length > 0 && (
            <button type="button" onClick={handleClear} className="btn btn-secondary">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove all
            </button>
          )}
        </header>

        {items.length === 0 ? (
          <div className="flex flex-col items-start gap-4 border-t border-velvet-line py-10">
            <Bookmark className="h-10 w-10 text-ticket" aria-hidden="true" />
            <h2 className="section-title">Nothing saved yet</h2>
            <p className="max-w-md text-haze">
              Press the bookmark on any movie or show to keep it here. Your list is saved in this browser.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/movies" className="btn btn-primary">Browse movies</Link>
              <Link to="/tv" className="btn btn-secondary">Browse TV shows</Link>
            </div>
          </div>
        ) : (
          <MovieGrid items={items} showType />
        )}
      </div>
    </main>
  );
}
