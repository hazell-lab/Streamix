// Every page, on a laptop and on a phone: it opens, fits the screen and is accessible.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, open, test } from './fixtures';

async function check(page: Page) {
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sideways, 'the page should not scroll sideways').toBeLessThanOrEqual(0);

  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([]);
}

test('profiles', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: "Who's watching?" })).toBeVisible();
  await check(page);
});

const PAGES = [
  { path: '/', shows: 'Trending Now' },
  { path: '/movies', shows: 'Movie 1' },
  { path: '/tv', shows: 'Show 1' },
  { path: '/pick', shows: 'Pick for me' },
  { path: '/search?q=dune', shows: 'dune 1' },
  { path: '/my-list', shows: 'My List' },
  { path: '/movie/693134', shows: 'Dune: Part Two' },
  { path: '/tv/1396', shows: 'Episodes' },
  { path: '/person/1', shows: 'Zendaya' },
  { path: '/no-such-page', shows: /not found|lost/i },
];

for (const { path, shows } of PAGES) {
  test(path, async ({ page }) => {
    await open(page, path);
    await expect(page.getByRole('heading', { name: shows, exact: true }).first()).toBeVisible();
    await check(page);
  });
}
