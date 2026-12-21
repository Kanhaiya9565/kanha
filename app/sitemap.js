import { publishedPosts } from '../lib/posts';
import site from '../site.json';
export const dynamic = 'force-dynamic';
export default async function sitemap() {
  const base = (site.siteUrl || 'http://localhost:3000').replace(/\/$/, '');
  return [{ url: base }, { url: base + '/blog' }, ...(await publishedPosts()).map(p => ({ url: base + '/blog/' + p.slug, lastModified: p.updated || p.date }))];
}

