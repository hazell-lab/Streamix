// Every test gets a page that never talks to the real TMDB or YouTube,
// and fails if the app throws an error or asks for something unexpected.
import { test as base, expect, type Page } from '@playwright/test';
import { answer } from './data';

const IMAGE = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="#345"/></svg>';

// A stand-in for YouTube's player: a 100 second video that starts by itself.
const YOUTUBE = `
  window.YT = { Player: function (element, { playerVars, events }) {
    let from = playerVars.start || 0, since = Date.now(), playing = false, volume = 100, muted = false;
    const time = () => Math.min(100, from + (playing ? (Date.now() - since) / 1000 : 0));
    const set = (next) => { from = time(); since = Date.now(); playing = next; events.onStateChange({ data: next ? 1 : 2 }); };
    Object.assign(this, {
      playVideo: () => set(true), pauseVideo: () => set(false),
      seekTo: (seconds) => { from = seconds; since = Date.now(); },
      mute: () => { muted = true; }, unMute: () => { muted = false; }, isMuted: () => muted,
      setVolume: (value) => { volume = value; }, getVolume: () => volume,
      getCurrentTime: time, getDuration: () => 100, destroy: () => {},
    });
    setTimeout(() => { events.onReady(); set(true); });
  } };
  window.onYouTubeIframeAPIReady();
`;

export const test = base.extend({
  page: async ({ page, baseURL }, runTest) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));

    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === baseURL) return route.continue();
      // The real fonts, because the banner tests measure text.
      if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return route.continue();
      if (url.hostname === 'image.tmdb.org') return route.fulfill({ contentType: 'image/svg+xml', body: IMAGE });
      if (url.href === 'https://www.youtube.com/iframe_api') return route.fulfill({ contentType: 'text/javascript', body: YOUTUBE });

      const data = url.hostname === 'api.themoviedb.org' ? answer(url.pathname.replace(/^\/3/, ''), url.searchParams) : null;
      if (data) return route.fulfill({ json: data, headers: { 'access-control-allow-origin': '*' } });
      problems.push(`Unexpected request: ${url.origin}${url.pathname}`);
      return route.abort();
    });

    await runTest(page);
    expect(problems).toEqual([]);
  },
});

/** Opens a page as the first profile. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.getByRole('button', { name: 'Watch as Me' }).click();
  await expect(page.getByRole('heading', { name: "Who's watching?" })).toBeHidden();
}

export { expect };
