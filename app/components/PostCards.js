import Link from 'next/link';
export default function PostCards({ posts }) {
  if (!posts.length) return <p className="muted">Abhi koi published guide nahi hai.</p>;
  return <div className="cards">{posts.map(p => <Link className="card" key={p.slug} href={'/blog/' + p.slug}>
    {p.coverId && <img className="card-cover" src={'/media/' + p.coverId} alt={p.coverAlt || p.title}/>}
    <span className="eyebrow">GUIDE · {p.date}</span><h3>{p.title}</h3><p>{p.description}</p><span className="read">Read guide →</span>
  </Link>)}</div>;
}

