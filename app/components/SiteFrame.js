import Link from 'next/link';
import site from '../../site.json';

export default function SiteFrame({ children }) {
  return <div className="blog-shell">
    <header className="header"><div className="nav wrap">
      <Link className="brand" href="/"><span className="mark">F</span>{site.name}</Link>
      <nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/blog">Blog</Link>
      {process.env.NODE_ENV === 'development' && <Link href="/editor">Editor</Link>}</nav>
    </div></header>
    {children}
    <footer><div className="wrap">© {new Date().getFullYear()} {site.name} · Registration guide</div></footer>
  </div>;
}
