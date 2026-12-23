import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Tonight from '../../src/components/Tonight';
import { getTonightPicks } from '../../src/services/tmdb';
import { getEndTime } from '../../src/utils/helpers';
import type { MediaDetails } from '../../src/types/tmdb';
import { dune, renderWithProviders } from '../test-utils';

vi.mock('../../src/services/tmdb', () => ({ getTonightPicks: vi.fn() }));

const NOW = new Date(2026, 0, 10, 20, 0);
const films: MediaDetails[] = [
  { ...dune, media_type: 'movie', runtime: 167 },
  { ...dune, id: 2, media_type: 'movie', title: 'Paddington', runtime: 95 },
];

beforeEach(() => vi.useFakeTimers({ now: NOW, toFake: ['Date'] }));
afterEach(() => vi.useRealTimers());

test('shows when the first movie would end, and updates when another is picked', async () => {
  vi.mocked(getTonightPicks).mockResolvedValue(films);
  const user = userEvent.setup();
  renderWithProviders(<Tonight />);

  expect(screen.getByRole('heading', { level: 1, name: 'What to watch tonight' })).toBeInTheDocument();

  const first = await screen.findByRole('article', { name: 'Dune: Part Two' });
  expect(first).toHaveTextContent(getEndTime(167, NOW).clock);

  await user.click(screen.getByRole('button', { name: /Paddington/, pressed: false }));

  const second = screen.getByRole('article', { name: 'Paddington' });
  expect(second).toHaveTextContent(getEndTime(95, NOW).clock);
  expect(within(second).getByRole('link', { name: 'Cast and details' })).toHaveAttribute('href', '/movie/2');
});

test('offers a retry when the movies fail to load', async () => {
  vi.mocked(getTonightPicks).mockRejectedValueOnce(new Error('Network error.')).mockResolvedValue(films);
  const user = userEvent.setup();
  renderWithProviders(<Tonight />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Network error.');
  await user.click(screen.getByRole('button', { name: /try again/i }));
  expect(await screen.findByRole('article', { name: 'Dune: Part Two' })).toBeInTheDocument();
});
