import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Home from '../src/pages/Home';
import Watch from '../src/pages/Watch';
import { getDetails } from '../src/services/tmdb';
import { dune, renderWithProviders } from './test-utils';

vi.mock('../src/services/tmdb', () => {
  const none = () => Promise.resolve([]);
  return {
    getDetails: vi.fn(),
    getTrending: none,
    getGenreMap: () => Promise.resolve({}),
    getPopularMovies: none,
    getTopRatedMovies: none,
    getNowPlayingMovies: none,
    getUpcomingMovies: none,
    getPopularTV: none,
  };
});

// A stand-in for YouTube's player that the tests can move along by hand.
const video = { time: 0, duration: 100, start: 0, state: (_: number) => {}, pause: vi.fn() };

beforeEach(() => {
  video.time = 0;
  video.pause.mockClear();
  vi.mocked(getDetails).mockResolvedValue({
    ...dune,
    media_type: 'movie',
    videos: { results: [{ key: 'abc', site: 'YouTube', type: 'Trailer' }] },
  });
  class FakePlayer {
    constructor(
      _: HTMLElement,
      options: {
        playerVars: Record<string, number>;
        events: { onReady: () => void; onStateChange: (event: { data: number }) => void };
      },
    ) {
      video.start = options.playerVars.start;
      video.state = (data) => options.events.onStateChange({ data });
      queueMicrotask(() => {
        options.events.onReady();
        video.state(1);
      });
    }
    playVideo = () => video.state(1);
    pauseVideo = () => {
      video.pause();
      video.state(2);
    };
    seekTo = (seconds: number) => {
      video.time = seconds;
    };
    mute() {}
    unMute() {}
    setVolume() {}
    getVolume = () => 100;
    isMuted = () => false;
    getCurrentTime = () => video.time;
    getDuration = () => video.duration;
    destroy() {}
  }
  window.YT = { Player: FakePlayer } as unknown as typeof window.YT;
});

afterEach(() => {
  delete window.YT;
});

const saved = () => JSON.parse(window.localStorage.getItem('streamix:progress') ?? '[]');

function openPlayer() {
  window.history.replaceState({}, '', '/');
  return renderWithProviders(
    <Routes>
      <Route path="*" element={<WatchDune />} />
    </Routes>,
  );
}

// The route param is what Watch reads the id from.
function WatchDune() {
  return (
    <Routes location="/693134">
      <Route path=":id" element={<Watch mediaType="movie" />} />
    </Routes>
  );
}

test('the player saves the place, and starts there next time', async () => {
  const user = userEvent.setup();
  const first = openPlayer();

  await screen.findByRole('button', { name: 'Pause' });
  await user.click(screen.getByRole('button', { name: 'Forward 10 seconds' }));
  await user.click(screen.getByRole('button', { name: 'Forward 10 seconds' }));
  await waitFor(() => expect(saved()).toEqual([expect.objectContaining({ time: 20, duration: 100 })]));
  first.unmount();

  openPlayer();
  await screen.findByRole('button', { name: 'Pause' });
  expect(video.start).toBe(20);
});

test('watching to the end clears the saved place', async () => {
  const user = userEvent.setup();
  openPlayer();
  await screen.findByRole('button', { name: 'Pause' });
  await user.click(screen.getByRole('button', { name: 'Forward 10 seconds' }));
  await waitFor(() => expect(saved()).toHaveLength(1));

  act(() => video.state(0));

  await waitFor(() => expect(saved()).toEqual([]));
  expect(screen.getByRole('button', { name: 'Play again' })).toBeInTheDocument();
});

test('the K key pauses', async () => {
  const user = userEvent.setup();
  openPlayer();
  await screen.findByRole('button', { name: 'Pause' });
  await user.keyboard('k');
  expect(video.pause).toHaveBeenCalledOnce();
  expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
});

test('Continue Watching shows real progress and titles can be removed', async () => {
  const item = { id: 693134, media_type: 'movie', title: 'Dune: Part Two', poster_path: '/p.jpg', backdrop_path: '/b.jpg', vote_average: 8.3 };
  window.localStorage.setItem('streamix:progress', JSON.stringify([{ item, time: 40, duration: 160 }]));
  const user = userEvent.setup();
  renderWithProviders(<Home />);

  expect(screen.getByRole('progressbar', { name: 'Watch progress' })).toHaveAttribute('aria-valuenow', '25');
  expect(screen.getByRole('link', { name: 'Resume Dune: Part Two' })).toHaveAttribute('href', '/watch/movie/693134');

  await user.click(screen.getByRole('button', { name: 'Remove Dune: Part Two from Continue Watching' }));
  expect(screen.queryByRole('region', { name: 'Continue Watching' })).not.toBeInTheDocument();
  expect(saved()).toEqual([]);
});
