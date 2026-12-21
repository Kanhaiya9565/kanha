import { publishedPosts } from '../../lib/posts';
import PostCards from '../components/PostCards';
import site from '../../site.json';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Blog guides', description: 'FWG registration aur helpful guides padhein.', ...(site.siteUrl ? { alternates: { canonical: '/blog' } } : {}) };
export default async function Blog() {
  return <section className="section wrap"><div className="blog-heading"><span className="eyebrow">ARTICLES</span><h1>Blog guides</h1><p>Latest registration guides aur helpful articles.</p></div><PostCards posts={await publishedPosts()}/></section>;
}

