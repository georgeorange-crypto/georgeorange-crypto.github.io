import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { pages } from '../data/edition';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  const paths = pages.flatMap(({ slug }) => {
    const path = slug ? slug + '/' : '';
    return ['/' + path, '/zh/' + path];
  });
  for (const post of posts) paths.push('/writing/' + post.id + '/');
  const items = paths.map(
    (path) => '<url><loc>' + new URL(path, site).href.replaceAll('&', '&amp;') + '</loc></url>',
  );
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      items.join('\n') +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
