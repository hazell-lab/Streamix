import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-velvet-line pb-24 pt-10 text-haze md:pb-10">
      <div className="page-x flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md space-y-3">
          <div className="text-chalk">
            <Logo />
          </div>
          <p>Work out what to watch, then watch it wherever you like. Streamix has trailers, not full movies.</p>
        </div>

        <div className="max-w-md space-y-3 text-sm md:pr-16">
          <p>
            <Link to="/movies" className="link inline-block py-1">Movies</Link>
            <Link to="/tv" className="link ml-5 inline-block py-1">TV shows</Link>
            <Link to="/my-list" className="link ml-5 inline-block py-1">My List</Link>
            <Link to="/search" className="link ml-5 inline-block py-1">Search</Link>
          </p>
          <p>
            Movie and TV data from{' '}
            <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className="link">
              The Movie Database
            </a>
            . This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </div>
    </footer>
  );
}
