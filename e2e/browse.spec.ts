import { expect, open, test } from './fixtures';

test('each profile keeps its own list', async ({ page }) => {
  await open(page, '/movie/693134');
  await page.getByRole('button', { name: /Add .*to My List|^My List$/ }).first().click();
  await page.goto('/my-list');
  await expect(page.getByRole('heading', { name: 'Dune: Part Two' })).toBeVisible();

  await page.goto('/profiles');
  await page.getByRole('button', { name: 'Add profile' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Sam');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: 'Watch as Sam' }).click();
  await expect(page.getByRole('button', { name: 'Profile menu, Sam' })).toBeVisible();

  await page.goto('/my-list');
  await expect(page.getByRole('heading', { name: 'My List', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dune: Part Two' })).toHaveCount(0);
});

test('a filter stays in the address, after a refresh and with the back button', async ({ page }) => {
  await open(page, '/movies');
  await page.getByRole('button', { name: 'Action' }).click();
  await expect(page).toHaveURL(/genre=28/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Action Movies' })).toBeVisible();

  await page.getByRole('link', { name: 'View details for Movie 1', exact: true }).click();
  await expect(page).toHaveURL(/\/movie\/200$/);
  await page.goBack();
  await expect(page).toHaveURL(/genre=28/);
  await expect(page.getByRole('heading', { name: 'Action Movies' })).toBeVisible();
});

test('search from the menu', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('link', { name: 'Search' }).first().click();
  await page.getByRole('textbox').or(page.getByRole('searchbox')).first().fill('dune');
  await expect(page.getByRole('heading', { name: 'dune 1', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/q=dune/);
});
