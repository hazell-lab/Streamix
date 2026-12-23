import { Suspense, lazy } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import TrailerModal from './components/TrailerModal';
import ToastContainer from './components/ToastContainer';
import ScrollToTop from './components/ScrollToTop';
import MissingApiKey from './components/MissingApiKey';
import LoadingSkeleton from './components/LoadingSkeleton';
import Home from './pages/Home';
import { useProfiles } from './context/ProfilesContext';
import { hasApiKey } from './services/tmdb';

// Home is the landing page, so it ships in the main bundle. Every other page is
// split into its own chunk and only downloaded the first time it is visited.
const Movies = lazy(() => import('./pages/Movies'));
const TVShows = lazy(() => import('./pages/TVShows'));
const Details = lazy(() => import('./pages/Details'));
const Search = lazy(() => import('./pages/Search'));
const MyList = lazy(() => import('./pages/MyList'));
const Person = lazy(() => import('./pages/Person'));
const Pick = lazy(() => import('./pages/Pick'));
const Watch = lazy(() => import('./pages/Watch'));
const Profiles = lazy(() => import('./pages/Profiles'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  return (
    <div className="page-x pt-28">
      <LoadingSkeleton variant="grid" />
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { active } = useProfiles();

  if (!hasApiKey) return <MissingApiKey />;

  // Every visit starts by asking who is watching, whatever page it starts on.
  if (!active || location.pathname === '/profiles') {
    return (
      <Suspense fallback={<div className="h-screen bg-surface" />}>
        <Profiles />
      </Suspense>
    );
  }

  // The player takes over the whole window: no navbar or footer.
  if (location.pathname.startsWith('/watch/')) {
    return (
      <Suspense fallback={<div className="h-screen bg-black" />}>
        <Routes>
          <Route path="/watch/movie/:id" element={<Watch mediaType="movie" />} />
          <Route path="/watch/tv/:id" element={<Watch mediaType="tv" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <a
        href="#content"
        className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Navbar />

      {/* Re-keying on the pathname replays the fade-in animation for every page change. */}
      <div key={location.pathname} id="content" tabIndex={-1} className="flex-1 animate-page-in outline-none">
        <Suspense fallback={<PageFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/tv" element={<TVShows />} />
            <Route path="/movie/:id" element={<Details mediaType="movie" />} />
            <Route path="/tv/:id" element={<Details mediaType="tv" />} />
            <Route path="/person/:id" element={<Person />} />
            <Route path="/pick" element={<Pick />} />
            <Route path="/search" element={<Search />} />
            <Route path="/my-list" element={<MyList />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>

      <Footer />
      <TrailerModal />
      <ToastContainer />
      <ScrollToTop />
    </div>
  );
}
