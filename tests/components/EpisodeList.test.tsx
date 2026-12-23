import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import EpisodeList from '../../src/components/EpisodeList';
import { getSeason } from '../../src/services/tmdb';
import { renderWithProviders } from '../test-utils';

vi.mock('../../src/services/tmdb', () => ({ getSeason: vi.fn() }));

const season = (number: number, count: number) => ({
  id: number,
  name: `Season ${number}`,
  season_number: number,
  episode_count: count,
  air_date: null,
  poster_path: null,
});
const seasons = [season(1, 12), season(2, 1)];

const episodes = (number: number, count: number, airDate = '2008-01-20') =>
  Array.from({ length: count }, (_, index) => ({
    id: number * 100 + index,
    name: `S${number} part ${index + 1}`,
    episode_number: index + 1,
    air_date: airDate,
    overview: 'Something happens.',
    runtime: 59,
    still_path: null,
  }));

beforeEach(() => {
  vi.mocked(getSeason).mockReset();
  vi.mocked(getSeason).mockImplementation((_, number) =>
    Promise.resolve({ episodes: number === 1 ? episodes(1, 12) : episodes(2, 1, '2999-05-04') }),
  );
});

test('shows the first season, folded when it is long', async () => {
  const user = userEvent.setup();
  renderWithProviders(<EpisodeList showId={1396} seasons={seasons} />);

  const first = (await screen.findAllByRole('listitem'))[0];
  expect(getSeason).toHaveBeenCalledWith(1396, 1);
  expect(within(first).getByRole('heading', { name: '1. S1 part 1' })).toBeInTheDocument();
  expect(first).toHaveTextContent('January 20, 2008');
  expect(first).toHaveTextContent('59m');
  expect(screen.getAllByRole('listitem')).toHaveLength(10);

  await user.click(screen.getByRole('button', { name: 'Show all 12 episodes' }));
  expect(screen.getAllByRole('listitem')).toHaveLength(12);
});

test('changing season loads its episodes, and says when one has not aired', async () => {
  const user = userEvent.setup();
  renderWithProviders(<EpisodeList showId={1396} seasons={seasons} />);
  await screen.findAllByRole('listitem');

  await user.selectOptions(screen.getByRole('combobox', { name: 'Season' }), '2');

  expect(await screen.findByText('S2 part 1')).toBeInTheDocument();
  expect(screen.getByText('Airs May 4, 2999')).toBeInTheDocument();
  expect(screen.queryByText('S1 part 1')).not.toBeInTheDocument();
});

test('a link can open a season, and a failed request can be tried again', async () => {
  vi.mocked(getSeason).mockRejectedValueOnce(new Error('Network error'));
  const user = userEvent.setup();
  renderWithProviders(<EpisodeList showId={1396} seasons={seasons} />, '/tv/1396?season=2');

  expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load the episodes");
  await user.click(screen.getByRole('button', { name: /try again/i }));

  expect(await screen.findByText('S2 part 1')).toBeInTheDocument();
  expect(getSeason).toHaveBeenLastCalledWith(1396, 2);
});
