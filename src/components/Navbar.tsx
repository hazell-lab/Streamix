import { Link, NavLink } from 'react-router-dom';
import { Bookmark, Clapperboard, Search, Ticket, Tv, type LucideIcon } from 'lucide-react';
import Logo from './Logo';
import { useMyList } from '../context/MyListContext';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { to: '/', label: 'Home', icon: Ticket, end: true },
  { to: '/movies', label: 'Movies', icon: Clapperboard },
  { to: '/tv', label: 'TV shows', icon: Tv },
  { to: '/my-list', label: 'My List', icon: Bookmark },
];

const SEARCH_LINK: NavItem = { to: '/search', label: 'Search', icon: Search };

// Header links on wider screens; on phones the same links sit in a bar within thumb reach.
export default function Navbar() {
  const { items: myList } = useMyList();

  const count = (link: NavItem) =>
    link.to === '/my-list' && myList.length > 0 ? (
      <>
        <span aria-hidden="true" className="rounded-full bg-ticket px-1.5 text-xs font-bold leading-5 text-velvet">
          {myList.length}
        </span>
        <span className="sr-only">{myList.length} saved</span>
      </>
    ) : null;

  return (
    <>
      <header className="sticky top-0 z-50 bg-velvet">
        <div className="page-x flex h-16 items-center gap-4 lg:h-20 lg:gap-8">
          <Link to="/" aria-label="Streamix home" className="rounded">
            <Logo />
          </Link>

          <nav className="hidden flex-1 items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-2 whitespace-nowrap border-b-[3px] px-2.5 lg:px-3 font-semibold transition-colors ${
                    isActive ? 'border-ticket text-chalk' : 'border-transparent text-haze hover:text-chalk'
                  }`
                }
              >
                {link.label}
                {count(link)}
              </NavLink>
            ))}

            <Link
              to="/search"
              className="ml-auto flex min-h-11 items-center gap-2.5 rounded-lg border border-velvet-line bg-velvet-raised px-3.5 text-haze transition-colors hover:border-haze lg:w-72"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              <span>
                Search<span className="hidden lg:inline"> titles</span>
              </span>
            </Link>
          </nav>
        </div>
      </header>

      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-velvet-line bg-velvet pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid h-16 grid-cols-5">
          {[...NAV_LINKS, SEARCH_LINK].map((link) => {
            const Icon = link.icon;
            return (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `relative flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold outline-offset-[-3px] ${
                      isActive ? 'text-ticket' : 'text-haze'
                    }`
                  }
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {link.label}
                  <span className="absolute left-1/2 top-1.5 ml-1.5">{count(link)}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
