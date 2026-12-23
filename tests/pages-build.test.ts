import { expect, test } from 'vitest';
import html from '../index.html?raw';
import app from '../src/App.tsx?raw';
import { PAGES, addSiteTags, renderPage } from '../build/pages';

const parse = (source: string) => new DOMParser().parseFromString(source, 'text/html');
const meta = (doc: Document, name: string) =>
  doc.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content');

test('every main page gets its own title and description', () => {
  PAGES.forEach((page) => {
    const doc = parse(renderPage(html, page));
    expect(doc.title).toBe(`${page.title} • Streamix`);
    expect(meta(doc, 'og:title')).toBe(doc.title);
    expect(meta(doc, 'description')).toBe(page.description);
    expect(meta(doc, 'og:description')).toBe(page.description);
    expect(doc.querySelector('#root')).not.toBeNull();
  });
});

test('main pages match the routes in App', () => {
  PAGES.forEach((page) => expect(app).toMatch(new RegExp(`["']/${page.path}["']`)));
});

test('link previews get full addresses, and 404.html claims no address of its own', () => {
  const movies = parse(addSiteTags(html, 'https://example.com/Streamix', 'movies'));
  expect(meta(movies, 'og:image')).toBe('https://example.com/Streamix/share.jpg');
  expect(meta(movies, 'og:url')).toBe('https://example.com/Streamix/movies');

  const missing = parse(addSiteTags(html, 'https://example.com/Streamix'));
  expect(meta(missing, 'og:image')).toBe('https://example.com/Streamix/share.jpg');
  expect(meta(missing, 'og:url')).toBeUndefined();
});
