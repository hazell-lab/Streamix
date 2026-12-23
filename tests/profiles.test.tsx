import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import App from '../src/App';
import { dune, renderWithProviders } from './test-utils';

vi.mock('../src/services/tmdb', () => {
  const none = () => Promise.resolve([]);
  return {
    hasApiKey: true,
    getTrending: none,
    getGenreMap: () => Promise.resolve({}),
    getPopularMovies: none,
    getTopRatedMovies: none,
    getNowPlayingMovies: none,
    getUpcomingMovies: none,
    getPopularTV: none,
  };
});

beforeEach(() => {
  window.scrollTo = vi.fn();
  // A list saved before profiles existed.
  window.localStorage.setItem('streamix:my-list', JSON.stringify([dune]));
});

const saved = (key: string) => JSON.parse(window.localStorage.getItem(key) ?? 'null');
const button = (name: string) => screen.findByRole('button', { name });

async function addProfile(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(await button('Add profile'));
  await user.type(screen.getByRole('textbox', { name: 'Name' }), name);
  await user.click(screen.getByRole('button', { name: 'Save' }));
}

test('a visit starts by asking who is watching, then goes to the page that was asked for', async () => {
  const user = userEvent.setup();
  renderWithProviders(<App />, '/my-list');

  expect(await screen.findByRole('heading', { name: "Who's watching?" })).toBeInTheDocument();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

  await user.click(await button('Watch as Me'));

  // The list from before profiles belongs to the first profile.
  expect(await screen.findByRole('heading', { name: 'Dune: Part Two' })).toBeInTheDocument();
});

test('each profile has its own lists', async () => {
  const user = userEvent.setup();
  const progress = [{ item: dune, time: 40, duration: 160 }];
  window.localStorage.setItem('streamix:progress', JSON.stringify(progress));
  renderWithProviders(<App />);

  await addProfile(user, 'Kids');
  await user.click(await button('Watch as Kids'));
  await button('Profile menu, Kids');
  expect(screen.queryByRole('region', { name: 'Continue Watching' })).not.toBeInTheDocument();
  expect(within(screen.getByRole('navigation', { name: 'Main navigation' })).queryByText('1')).not.toBeInTheDocument();

  await user.click(await button('Profile menu, Kids'));
  await user.click(screen.getByRole('menuitem', { name: 'Switch to Me' }));
  await button('Profile menu, Me');
  expect(screen.getByRole('region', { name: 'Continue Watching' })).toBeInTheDocument();

  // Switching never writes one profile's lists over another's.
  expect(saved('streamix:my-list')).toHaveLength(1);
  expect(saved('streamix:progress')).toEqual(progress);
  const kids = saved('streamix:profiles')[1];
  expect(saved(`streamix:my-list:${kids.id}`)).toEqual([]);
});

test('a profile can be renamed and given another picture', async () => {
  const user = userEvent.setup();
  renderWithProviders(<App />);

  await user.click(await button('Manage profiles'));
  await user.click(await button('Edit Me'));
  const name = screen.getByRole('textbox', { name: 'Name' });
  await user.clear(name);
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a name');

  await user.type(name, 'Alex');
  await user.click(screen.getByRole('radio', { name: 'Robot' }));
  await user.click(screen.getByRole('button', { name: 'Save' }));

  expect(await button('Edit Alex')).toBeInTheDocument();
  expect(saved('streamix:profiles')).toEqual([{ id: 'main', name: 'Alex', avatar: 'robot' }]);
});

test('deleting a profile asks first, then deletes only its lists', async () => {
  const user = userEvent.setup();
  renderWithProviders(<App />);
  await addProfile(user, 'Kids');
  await user.click(await button('Watch as Kids'));
  await button('Profile menu, Kids');
  const { id } = saved('streamix:profiles')[1];
  expect(saved(`streamix:my-list:${id}`)).toEqual([]);

  await user.click(await button('Profile menu, Kids'));
  await user.click(screen.getByRole('menuitem', { name: 'Manage profiles' }));
  await user.click(await button('Edit Kids'));
  await user.click(await button('Delete profile'));
  expect(screen.getByRole('button', { name: 'Keep profile' })).toHaveFocus();
  await user.click(await button('Delete profile'));

  expect(await button('Edit Me')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Edit Kids' })).not.toBeInTheDocument();
  expect(Object.keys(window.localStorage).filter((key) => key.endsWith(id))).toEqual([]);
  expect(saved('streamix:my-list')).toHaveLength(1);
});
