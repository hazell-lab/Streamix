import { Link } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle';

export default function NotFound() {
  usePageTitle('Page not found');

  return (
    <main className="page-x flex min-h-[70vh] flex-col items-start justify-center gap-5">
      <h1 className="page-title max-w-[16ch] lg:text-6xl">There's no page at this address</h1>
      <p className="max-w-md text-lg text-haze">The link may be old or mistyped. You can search for the title instead.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/search" className="btn btn-primary">Search titles</Link>
        <Link to="/" className="btn btn-secondary">Go to the home page</Link>
      </div>
    </main>
  );
}
