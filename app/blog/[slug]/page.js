import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { publishedPost } from '../../../lib/posts';
import site from '../../../site.json';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await publishedPost(slug);
  if (!p) return { title: 'Post not found' };
  return { title: p.title, description: p.description, ...(site.siteUrl ? { alternates: { canonical: '/blog/' + slug } } : {}),
    openGraph: { type: 'article', title: p.title, description: p.description, ...(site.siteUrl ? { url: '/blog/' + slug, ...(p.coverId ? { images: ['/media/' + p.coverId] } : {}) } : {}), publishedTime: p.date },
    twitter: { card: 'summary', title: p.title, description: p.description } };
}
export default async function Article({ params }) {
  const { slug } = await params;
  const p = await publishedPost(slug);
  if (!p) notFound();
  const base = site.siteUrl?.replace(/\/$/, '');
  const data = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.updated || p.date,
    ...(base ? { mainEntityOfPage: base + '/blog/' + slug, ...(p.coverId ? { image: base + '/media/' + p.coverId } : {}) } : {}) };
  return <article className="article">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}/>
    <Link className="read" href="/blog">← All posts</Link>
    <p className="eyebrow">{p.date}</p><h1>{p.title}</h1><p className="intro">{p.description}</p>
    {p.coverId && <img className="article-cover" src={'/media/' + p.coverId} alt={p.coverAlt || p.title}/>}
    <div className="prose"><ReactMarkdown>{p.body}</ReactMarkdown></div>
  </article>;
}

