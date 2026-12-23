import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import Pick from '../src/pages/Pick';
import { getMoviesForMood } from '../src/services/tmdb';
import { dune, renderWithProviders } from './test-utils';

vi.mock('../src/services/tmdb', () => ({ getMoviesForMood: vi.fn() }));

test('Pick for me shows three movies, then three others', async () => {
  const movies = Array.from({ length: 6 }, (_, index) => ({ ...dune, id: index + 1, title: `Movie ${index + 1}` }));
  vi.mocked(getMoviesForMood).mockResolvedValue(movies);
  const user = userEvent.setup();
  renderWithProviders(<Pick />);

  await user.click(screen.getByRole('button', { name: 'Under 90 minutes' }));
  expect(getMoviesForMood).not.toHaveBeenCalled(); // waits for a mood

  await user.click(screen.getByRole('button', { name: 'Funny' }));
  expect(getMoviesForMood).toHaveBeenCalledWith('35', 90);

  const titles = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
  await screen.findAllByRole('heading', { level: 3 });
  const first = titles();
  expect(first).toHaveLength(3);

  await user.click(screen.getByRole('button', { name: 'Show three others' }));
  expect(new Set([...first, ...titles()]).size).toBe(6); // no repeats
});
