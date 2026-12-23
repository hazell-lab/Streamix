# Streamix

Work out what to watch, and what time you'd be done. Streamix suggests a few movies, shows when each one ends if you start it now, and lets you watch trailers, search, filter by genre and save titles for later. Built with **React, TypeScript, Vite and Tailwind CSS** on real data from the **TMDB API**.

> Streamix is a front-end portfolio project. It does not host or stream any videos (trailers are embedded from YouTube).

**[🔗 Live Demo](https://hazell-lab.github.io/Streamix/)** · [Source code](https://github.com/hazell-lab/Streamix) · [Portfolio](https://hazell-lab.github.io)

![Streamix home page](docs/screenshot.jpg)

## Features

- **What to watch** – the home page offers five trending movies on a cinema ticket; the stub shows the time each one would end if you started now, in your own clock format
- **Coming to cinemas** – upcoming releases in date order, ready to save
- **Rows** – recently viewed, in cinemas now, popular TV shows and highest rated movies, with arrows that appear only when there is more to scroll
- **Movie cards** – play the trailer or save to My List without leaving the page; posters are served in several sizes and lazy-loaded
- **Details pages** (`/movie/:id`, `/tv/:id`) – end time, rating, genres, cast, seasons, trailer, similar and recommended titles
- **Search** – debounced multi-search (movies + TV), loading skeletons, empty state, error handling, "Load more", shareable `?q=` URLs
- **Movies & TV Shows pages** – curated rows plus genre filtering and sorting, both stored in the URL (e.g. `/movies?genre=28&sort=vote_average.desc`) so links can be shared, with pagination
- **My List** – add/remove titles, persisted in LocalStorage and kept in sync across open tabs
- **Trailer modal** – YouTube trailer from TMDB; closes with the X button, a click outside, or `Esc`; keeps keyboard focus inside while open and returns it to the button that opened it
- **Extras** – toast notifications, back-to-top button, 404 page
- **Responsive** – desktop, tablet and mobile, with a bottom navigation bar on phones
- **Fast first load** – every page except Home is code-split with `React.lazy`, so it is only downloaded when visited
- **Accessible** – skip link, ARIA labels, visible focus states, `Esc` closes the trailer, and animations switch off when the OS "reduce motion" setting is on

## Design

The look comes from a picture house: velvet purple, and a yellow ticket kept for the things that matter (the end time, the main action, the page you are on). Headings are set in Hepta Slab, after the wood type on old cinema bills, and everything else in Hanken Grotesk. The colours and type live in `tailwind.config.js`; the ticket itself is plain CSS in `src/index.css`.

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
| LocalStorage | My List + Recently Viewed |
| ESLint 9 | Linting (React + Hooks rules) |
| Vitest + React Testing Library | Unit, hook and component tests (41 tests) |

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
```

Restart `npm run dev` after editing `.env`.

## Project structure

```
Streamix/
├── docs/                    # README screenshot + TypeScript notes
├── .github/workflows/       # pull request checks + GitHub Pages deploy
├── public/                  # favicon
├── src/
│   ├── assets/              # placeholder image used as a fallback
│   ├── components/          # Navbar, Tonight, TicketStub, MovieRow, MovieCard, MovieGrid, TrailerModal,
│   │                        # SearchBar, LoadingSkeleton, ErrorMessage, Footer, GenreFilter, ...
│   ├── context/             # MyList, RecentlyViewed, Toast and Trailer providers
│   ├── hooks/               # useFetch, useDebounce, useLocalStorage, useDiscover, ...
│   ├── pages/               # Home, Movies, TVShows, Details, Search, MyList, NotFound
│   ├── services/tmdb.ts     # every TMDB request lives here
│   ├── types/tmdb.ts        # shared types: MediaItem, MediaDetails, ListItem, ...
│   ├── utils/helpers.ts     # image URLs, formatting, small pure functions
│   ├── App.tsx              # layout + routes
│   └── main.tsx             # providers + router
├── tests/                   # Vitest tests: helpers, hooks and components
├── .env.example
├── eslint.config.js
├── tailwind.config.js
├── tsconfig.json            # strict TypeScript settings
└── vite.config.ts
```

## Deploying

The live demo is at [hazell-lab.github.io/Streamix](https://hazell-lab.github.io/Streamix/). `.github/workflows/pages.yml` lints, tests, type-checks and builds the app on every push to `main`, then publishes it to GitHub Pages. `.github/workflows/ci.yml` runs the same checks and build on every pull request into `main`, without deploying. To set it up in your own copy:

1. Under **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Under **Settings → Secrets and variables → Actions**, add a repository secret named `VITE_TMDB_API_KEY` with your TMDB key.

The workflow builds with `--base=/<repo name>/` and the router reads that base path, so every link stays inside `/Streamix/`. GitHub Pages has no rewrites, so the workflow also copies `index.html` to `404.html`: opening `/Streamix/movie/123` directly still loads the app, which then shows the right page.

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
- Actor pages and "watch providers" info
- Keyboard navigation inside carousels
- PWA / offline support

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data and images are provided by [The Movie Database](https://www.themoviedb.org).

## Author

Built by **Hazim Aqil**, Software Engineering student at the German-Malaysian Institute (GMI).

- Portfolio: [hazell-lab.github.io](https://hazell-lab.github.io)
- GitHub: [@hazell-lab](https://github.com/hazell-lab)
- LinkedIn: [mdhazimaqil](https://www.linkedin.com/in/mdhazimaqil/)
