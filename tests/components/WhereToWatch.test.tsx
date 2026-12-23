import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import WhereToWatch from '../../src/components/WhereToWatch';
import type { WatchRegions } from '../../src/types/tmdb';
import { renderWithProviders } from '../test-utils';

const regions: WatchRegions = {
  MY: { link: 'https://example.com/my', flatrate: [{ provider_id: 1, provider_name: 'StreamOne', logo_path: null }] },
  US: { rent: [{ provider_id: 2, provider_name: 'RentTwo', logo_path: null }] },
};

beforeEach(() => window.localStorage.setItem('streamix:region', '"MY"'));

test('shows the services for the saved country and remembers a new choice', async () => {
  const user = userEvent.setup();
  renderWithProviders(<WhereToWatch title="Dune" regions={regions} />);

  expect(screen.getByRole('heading', { name: 'Included with' })).toBeInTheDocument();
  expect(screen.getByText('StreamOne')).toBeInTheDocument();

  await user.selectOptions(screen.getByRole('combobox', { name: 'Country' }), 'United States');

  expect(screen.getByText('RentTwo')).toBeInTheDocument();
  expect(screen.queryByText('StreamOne')).not.toBeInTheDocument();
  expect(window.localStorage.getItem('streamix:region')).toBe('"US"');
});

test('says so when nothing is available in the chosen country', () => {
  window.localStorage.setItem('streamix:region', '"FR"');
  renderWithProviders(<WhereToWatch title="Dune" regions={regions} />);

  expect(screen.getByText(/No service in France has Dune right now/)).toBeInTheDocument();
});
