import type { Plugin } from 'vite';

interface Page {
  path: string;
  title: string;
  description: string;
}

// The pages with a fixed address. Every other one (/movie/693134) gets 404.html.
export const PAGES: Page[] = [
  { path: 'movies', title: 'Movies', description: 'Browse movies by genre, rating and release date.' },
  { path: 'tv', title: 'TV Shows', description: 'Browse TV shows by genre, and see the episodes of every season.' },
  { path: 'pick', title: 'Pick for me', description: 'Choose a mood and how much time you have, and get three well-rated movies.' },
  { path: 'search', title: 'Search', description: 'Search movies and TV shows.' },
  { path: 'my-list', title: 'My List', description: 'The movies and shows you saved for later.' },
  { path: 'profiles', title: "Who's watching?", description: 'Choose a profile, each with its own list and watch history.' },
];

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function setMeta(html: string, name: string, content: string): string {
  const tag = new RegExp(`(<meta\\s+(?:name|property)="${name}"\\s+content=")[^"]*`);
  if (!tag.test(html)) throw new Error(`index.html has no "${name}" tag`);
  return html.replace(tag, (_, start: string) => start + escape(content));
}

/** The built index.html, with one page's own title and description. */
export function renderPage(html: string, { title, description }: Page): string {
  const fullTitle = `${title} • Streamix`;
  let page = html.replace(/<title>[^<]*/, () => `<title>${escape(fullTitle)}`);
  page = setMeta(page, 'og:title', fullTitle);
  page = setMeta(page, 'og:description', description);
  return setMeta(page, 'description', description);
}

/** Link previews need full addresses, so these tags depend on where the site lives. */
export function addSiteTags(html: string, siteUrl: string, path?: string): string {
  const tags = [`<meta property="og:image" content="${escape(siteUrl)}/share.jpg" />`];
  if (path !== undefined) tags.push(`<meta property="og:url" content="${escape(siteUrl)}/${path}" />`);
  return html.replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`);
}

/**
 * GitHub Pages has no rewrites: it only serves files that exist, and answers everything
 * else with 404.html and a "not found" status. So this writes a real file for each main
 * page (/movies is served from movies.html), and a 404.html that still loads the app.
 */
export function staticPages(siteUrl = ''): Plugin {
  const site = siteUrl.replace(/\/+$/, '');
  const withSite = (html: string, path?: string) => (site ? addSiteTags(html, site, path) : html);

  return {
    name: 'streamix-static-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') throw new Error('index.html is missing from the build');
      const html = String(index.source);

      PAGES.forEach((page) => {
        this.emitFile({ type: 'asset', fileName: `${page.path}.html`, source: withSite(renderPage(html, page), page.path) });
      });
      // No address here: this one file stands in for many pages.
      this.emitFile({ type: 'asset', fileName: '404.html', source: withSite(html) });
      index.source = withSite(html, '');
    },
  };
}
