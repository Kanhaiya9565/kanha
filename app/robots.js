import site from '../site.json';
export default function robots() {
  const base = (site.siteUrl || 'http://localhost:3000').replace(/\/$/, '');
  return { rules: { userAgent: '*', allow: '/', disallow: '/editor' }, sitemap: base + '/sitemap.xml' };
}

