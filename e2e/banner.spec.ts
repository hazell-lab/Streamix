// The banner's text is stacked up from the bottom, so a long title could reach the menu.
// It once did, on short laptop screens.
import { BANNER_TITLES } from './data';
import { expect, open, test } from './fixtures';

const SCREENS = [
  { width: 1280, height: 640 },
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 375, height: 667 },
];

for (const screen of SCREENS) {
  test(`titles stay clear of the menu at ${screen.width}x${screen.height}`, async ({ page }, { project }) => {
    test.skip(project.name === 'phone', 'these tests set their own screen size');
    await page.setViewportSize(screen);
    await open(page, '/');
    const banner = page.getByRole('region', { name: 'Trending today' });
    await page.evaluate(() => document.fonts.ready);

    for (const title of BANNER_TITLES) {
      await banner.getByRole('button', { name: `Show ${title}`, exact: true }).click();
      await expect(banner.getByRole('heading', { name: title })).toBeVisible();
      const menu = await page.getByRole('banner').boundingBox();
      const label = await banner.getByText('Trending today').boundingBox();
      expect.soft(label!.y - (menu!.y + menu!.height), title).toBeGreaterThanOrEqual(24);
    }
  });
}
