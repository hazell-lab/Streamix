import { expect, open, test } from './fixtures';

test('play a title, leave, and carry on from Continue Watching', async ({ page }) => {
  await open(page, '/movie/693134');
  await page.getByRole('link', { name: 'Play', exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();

  await page.keyboard.press('k');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Forward 10 seconds' }).click();
  await page.goBack();

  await page.getByRole('link', { name: 'Streamix home' }).click();
  await expect(page.getByRole('heading', { name: 'Continue Watching' })).toBeVisible();

  await page.goto('/watch/movie/693134');
  await expect.poll(() => page.getByRole('slider', { name: 'Progress' }).inputValue().then(Number)).toBeGreaterThanOrEqual(40);
});

test('the player and its controls fit the window', async ({ page }) => {
  await open(page, '/watch/movie/693134');
  const controls = page.getByRole('group', { name: 'Player controls' });
  await expect(controls.getByRole('button', { name: 'Pause' })).toBeEnabled();
  for (const control of await controls.getByRole('button').all()) await expect(control).toBeInViewport({ ratio: 1 });
});

test('F fills the screen, and F again leaves it', async ({ page }) => {
  await open(page, '/watch/movie/693134');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await page.keyboard.press('f');
  await expect(page.getByRole('button', { name: 'Exit full screen' })).toBeVisible();
  expect(await page.evaluate(() => document.fullscreenElement?.tagName)).toBeTruthy();
  await page.keyboard.press('f');
  await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible();
});
