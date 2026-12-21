'use client';
import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deletePost } from './actions';
import { logout } from './auth-actions';

const isPublished = p => !p.status || p.status === 'published';

export default function PostList({ posts }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [confirming, setConfirming] = useState('');
  const [removed, setRemoved] = useState([]);
  const [message, setMessage] = useState(null);
  const [pending, startTransition] = useTransition();

  const live = posts.filter(p => !removed.includes(p.slug));
  const counts = { all: live.length, published: live.filter(isPublished).length, draft: live.filter(p => !isPublished(p)).length };
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return live.filter(p => (filter === 'all' || (filter === 'published') === isPublished(p))
      && (!q || p.title?.toLowerCase().includes(q) || p.slug.includes(q)));
  }, [live, query, filter]);

  function remove(post) {
    startTransition(async () => {
      const result = await deletePost(post.slug);
      if (result.loggedOut) { router.push('/editor/login'); return; }
      if (result.error) { setMessage({ error: true, text: result.error }); return; }
      setRemoved(r => [...r, post.slug]);
      setConfirming('');
      setMessage({ text: `"${post.title}" delete ho gaya.` });
      router.refresh();
    });
  }

  return <section className="admin wrap">
    <div className="admin-head">
      <div><span className="eyebrow">PUBLISHING</span><h1>Blog posts</h1></div>
      <div className="actions">
        <Link href="/editor/new" className="button">+ Add new blog</Link>
        <form action={logout}><button className="secondary">Logout</button></form>
      </div>
    </div>

    {message && <p className={message.error ? 'notice error' : 'notice'} role="status">{message.text}</p>}

    <div className="admin-tools">
      <div className="tabs" role="tablist">
        {[['all', 'All'], ['published', 'Published'], ['draft', 'Drafts']].map(([key, label]) =>
          <button key={key} type="button" role="tab" aria-selected={filter === key}
            className={filter === key ? 'tab active' : 'tab'} onClick={() => setFilter(key)}>
            {label} <span className="count">{counts[key]}</span>
          </button>)}
      </div>
      <input className="search" type="search" placeholder="Title ya slug se search karein…" value={query}
        onChange={e => setQuery(e.target.value)} aria-label="Search posts"/>
    </div>

    <div className="post-table">
      {shown.length === 0 && <div className="empty">
        {live.length === 0
          ? <><strong>Abhi koi blog nahi hai.</strong><p className="muted">Pehla article likhne ke liye “Add new blog” dabayein.</p><Link href="/editor/new" className="button">+ Add new blog</Link></>
          : <p className="muted">Is filter/search me koi post nahi mili.</p>}
      </div>}
      {shown.map(p => <div className="post-row" key={p.slug}>
        <div className="thumb">{p.coverId ? <img src={'/media/' + p.coverId} alt=""/> : <span>{(p.title || '?').charAt(0).toUpperCase()}</span>}</div>
        <div className="post-info">
          <Link href={'/editor/edit/' + p.slug} className="post-title">{p.title}</Link>
          <div className="post-meta">
            <span className={isPublished(p) ? 'badge published' : 'badge draft'}>{isPublished(p) ? 'Published' : 'Draft'}</span>
            <span>{p.date}</span><span className="slug">/blog/{p.slug}</span>
          </div>
        </div>
        {confirming === p.slug
          ? <div className="actions confirm">
              <span>Delete karein?</span>
              <button type="button" className="danger small" disabled={pending} onClick={() => remove(p)}>{pending ? 'Deleting…' : 'Haan, delete'}</button>
              <button type="button" className="secondary small" disabled={pending} onClick={() => setConfirming('')}>Cancel</button>
            </div>
          : <div className="actions">
              {isPublished(p) && <Link className="button secondary small" href={'/blog/' + p.slug} target="_blank">View</Link>}
              <Link className="button secondary small" href={'/editor/edit/' + p.slug}>Edit</Link>
              <button type="button" className="danger-outline small" onClick={() => { setConfirming(p.slug); setMessage(null); }}>Delete</button>
            </div>}
      </div>)}
    </div>
  </section>;
}
