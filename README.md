# Streamix

A cinematic, Netflix-inspired streaming UI built with **React, TypeScript, Vite and Tailwind CSS**, powered by real data from the **TMDB API**. Browse trending titles, watch trailers, search, filter by genre and keep a personal watch list that survives page refreshes.

> Streamix is a front-end portfolio project. It is not affiliated with Netflix, and it does not host or stream any videos (trailers are embedded from YouTube).

**[🔗 Live Demo](https://hazell-lab.github.io/Streamix/)** · [Source code](https://github.com/hazell-lab/Streamix) · [Portfolio](https://hazell-lab.github.io)

![Streamix home page: a large banner for a trending movie above a Continue Watching row](docs/images/home.jpg)

| Profiles | Player | Episode lists |
| --- | --- | --- |
| ![The "Who's watching?" screen with four profiles](docs/images/profiles.jpg) | ![The full-window player with its own controls](docs/images/player.jpg) | ![A list of episodes with a season menu](docs/images/episodes.jpg) |

## Features

- **Home** – transparent navbar that turns solid on scroll, a trending slideshow you can pause, and horizontal rows: Trending Now, Popular Movies, Top Rated, Now Playing, Upcoming, Popular TV Shows
- **Smooth carousels** – left/right arrows, smooth scrolling, arrows appear only when there is more to scroll
- **Movie cards** – hover-to-enlarge animation, play trailer, add to My List, details button, lazy-loaded images with fallbacks
- **Details pages** (`/movie/:id`, `/tv/:id`) – backdrop, poster, rating, runtime/seasons, genres, cast, trailer, similar and recommended titles
- **Episode lists** – pick a season on any TV show and see its episodes with pictures, dates, lengths and descriptions; the season is kept in the URL (`/tv/1396?season=2`)
- **Pick for me** (`/pick`) – choose a mood and how much time you have, and get three well-rated movies
- **Actor pages** (`/person/:id`) – photo, biography and best-known titles, linked from every cast list
- **Search** – debounced multi-search (movies + TV), loading skeletons, empty state, error handling, "Load more", shareable `?q=` URLs
- **Movies & TV Shows pages** – curated rows plus genre filtering and sorting, both stored in the URL (e.g. `/movies?genre=28&sort=vote_average.desc`) so links can be shared, with pagination
- **Player** (`/watch/movie/:id`, `/watch/tv/:id`) – full-window player with its own play, skip, progress, volume and full-screen controls, plus keyboard shortcuts (Space or K, arrows, M, F). It plays trailers through YouTube's player API
- **Continue Watching** – remembers where you stopped in each title, resumes from there, and clears a title once you finish it
- **Profiles** – a "Who's watching?" screen at the start of each visit; up to five profiles, each with its own picture, My List, Continue Watching and Recently Viewed
- **My List** – add/remove titles, persisted in LocalStorage and kept in sync across open tabs
- **Trailer modal** – YouTube trailer from TMDB; closes with the X button, a click outside, or `Esc`; keeps keyboard focus inside while open and returns it to the button that opened it
- **Extras** – Recently Viewed row, toast notifications, scroll-to-top button, 404 page, page fade transitions, custom scrollbar
- **Responsive** – desktop, laptop, tablet and mobile, with a mobile menu
- **Motion** – banner pictures drift and cross-fade, rows slide in the first time you reach them, and picks are dealt like cards; all of it stops when the OS "reduce motion" setting is on
- **Fast first load** – every page except Home is code-split with `React.lazy`, so it is only downloaded when visited
- **Accessible** – ARIA labels, visible focus states, `Esc` closes menus and dialogs, and animations switch off when the OS "reduce motion" setting is on

## Tech stack

| Tool | Purpose |
| --- | --- |
| React 18 + Vite | UI and dev tooling |
| TypeScript (strict mode) | Language and type checking |
| Tailwind CSS 3 | Styling |
| React Router 7 | Routing |
| Axios | HTTP client |
| TMDB API | Movie and TV data |
| Lucide React | Icons |
| LocalStorage | Profiles, and each one's My List, Recently Viewed and watch progress |
| ESLint 9 | Linting (React + Hooks rules) |
| Vitest + React Testing Library | Unit, hook and component tests (55 tests) |
| Playwright + axe-core | Browser tests on laptop and phone screens (23 tests) |

## Installation

Requires **Node.js 22.22.2+, 24.15+ or 26+**.

```bash
git clone https://github.com/hazell-lab/Streamix.git
cd Streamix
npm install
```

## Environment setup

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and paste your TMDB key:
   ```env
   VITE_TMDB_API_KEY=your_key_here
   ```

The key is read only in `src/services/tmdb.ts`, never inside components. `.env` is git-ignored.

### TMDB API setup

1. Create a free account at <https://www.themoviedb.org/signup>.
2. Go to **Settings → API** (<https://www.themoviedb.org/settings/api>).
3. Click **Create** / **Request an API key**, choose **Developer**, and fill in the short form (a personal portfolio project is fine).
4. Copy the **API Key (v3 auth)** – the shorter one, *not* the long "Read Access Token".
5. Paste it into `.env` as shown above.

## Running locally

```bash
npm run dev       # start the dev server (http://localhost:5173)
npm run build     # type-check, then production build in /dist
npm run preview   # preview the production build
npm run typecheck # check types with the TypeScript compiler
npm run lint      # check the code with ESLint
npm test          # run all tests once (Vitest)
npm run test:watch # re-run tests on every save
npm run test:e2e  # browser tests (first time: npx playwright install chromium)
```

Restart `npm run dev` after editing `.env`.

## Project structure

```
Streamix/
├── docs/                    # README pictures, testing and TypeScript notes
├── .github/workflows/       # pull request checks + GitHub Pages deploy
├── build/                   # writes a file for each main page
├── public/                  # favicon and link preview picture
├── src/
│   ├── assets/              # placeholder image used as a fallback
│   ├── components/          # Navbar, Hero, MovieRow, MovieCard, MovieGrid, TrailerModal,
│   │                        # SearchBar, LoadingSkeleton, ErrorMessage, Footer, GenreFilter, ...
│   ├── context/             # Profiles, MyList, RecentlyViewed, WatchProgress, Toast and Trailer providers
│   ├── hooks/               # useFetch, useDebounce, useLocalStorage, useYouTubePlayer, ...
│   ├── pages/               # Home, Movies, TVShows, Profiles, Details, Watch, Person, Pick, Search, ...
│   ├── services/tmdb.ts     # every TMDB request lives here
│   ├── types/tmdb.ts        # shared types: MediaItem, MediaDetails, ListItem, ...
│   ├── utils/helpers.ts     # image URLs, formatting, small pure functions
│   ├── App.tsx              # layout + routes
│   └── main.tsx             # providers + router
├── tests/                   # Vitest tests: helpers, hooks and components
├── e2e/                     # Playwright tests: the built app in a real browser
├── .env.example
├── eslint.config.js
├── tailwind.config.js
├── tsconfig.json            # strict TypeScript settings
└── vite.config.ts
```

## Deploying

The live demo is at [hazell-lab.github.io/Streamix](https://hazell-lab.github.io/Streamix/). `.github/workflows/pages.yml` lints, tests (browser tests too), type-checks and builds the app on every push to `main`, then publishes it to GitHub Pages. `.github/workflows/ci.yml` runs the same checks and build on every pull request into `main`, without deploying. To set it up in your own copy:

1. Under **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Under **Settings → Secrets and variables → Actions**, add a repository secret named `VITE_TMDB_API_KEY` with your TMDB key.

The workflow builds with `--base=/<repo name>/` and the router reads that base path, so every link stays inside `/Streamix/`. GitHub Pages has no rewrites and only serves files that exist, so the build (`build/pages.ts`) writes a real file for each main page, such as `movies.html` for `/movies`, with its own title and description for link previews. Every other address, such as `/Streamix/movie/123`, gets `404.html`, which still loads the app and shows the right page. `SITE_URL` is the site's full address, which link previews need.

> Note: any `VITE_` variable is bundled into the JavaScript the browser downloads, so the TMDB key is visible to anyone who inspects the site. That is normal for a front-end-only TMDB project (the key is free and read-only), but never put a secret key in a `VITE_` variable.

## What I learned

- Structuring a React app into components, pages, hooks, context and a service layer
- Writing custom hooks (`useFetch`, `useDebounce`, `useLocalStorage`, `useDiscover`) and handling race conditions with cleanup flags
- Sharing global state with the Context API (My List, toasts, trailer modal) without prop drilling
- Routing with React Router: dynamic params, query strings, 404 pages, scroll restoration, lazy-loaded routes
- Centralising API calls with Axios, friendly error messages, and a tiny request cache
- Building responsive, accessible UI with Tailwind (focus states, ARIA labels, keyboard support, focus trapping, reduced motion)
- Migrating a React codebase from JavaScript to strict TypeScript: typed props, generic hooks, typed context and type guards for API and LocalStorage data ([notes](docs/TYPESCRIPT.md))
- Testing React components and hooks the way users interact with them (React Testing Library, user-event, mocked API calls) ([notes](docs/TESTING.md))
- Linting with ESLint and writing unit tests for pure functions
- Loading, empty and error states for every async view

## Future improvements

- User accounts and cloud-synced lists
- Infinite scroll instead of "Load more"
- Keyboard navigation inside carousels
- PWA / offline support

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data and images are provided by [The Movie Database](https://www.themoviedb.org).

## Author

Built by **Hazim Aqil**, Software Engineering student at the German-Malaysian Institute (GMI).

- Portfolio: [hazell-lab.github.io](https://hazell-lab.github.io)
- GitHub: [@hazell-lab](https://github.com/hazell-lab)
- LinkedIn: [mdhazimaqil](https://www.linkedin.com/in/mdhazimaqil/)
