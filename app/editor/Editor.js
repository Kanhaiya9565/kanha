'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { savePost } from './actions';
import RichEditor from './RichEditor';

const empty = () => ({ title: '', slug: '', description: '', body: '', date: new Date().toISOString().slice(0,10), status: 'draft', coverId: '', coverAlt: '' });
const slugify = text => text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);
export default function Editor({ post }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(savePost, {});
  const [form, setForm] = useState(() => post ? { ...empty(), ...post, description: post.description || '', body: post.body || '', coverId: post.coverId || '', coverAlt: post.coverAlt || '', status: post.status || 'published' } : empty());
  const [original, setOriginal] = useState(post?.slug || '');
  const [autoSlug, setAutoSlug] = useState(!post);
  const [preview, setPreview] = useState(false);
  const coverInput = useRef(null);
  const [coverPreview, setCoverPreview] = useState('');
  useEffect(() => {
    if (state.loggedOut) { router.push('/editor/login'); return; }
    if (state.success) {
      setForm(old => ({ ...old, status: state.status, coverId: state.coverId || '' }));
      if (coverInput.current) coverInput.current.value = '';
      setCoverPreview(''); setOriginal(state.slug); setAutoSlug(false);
      // a new post becomes an edit after its first save
      if (!original) window.history.replaceState(null, '', '/editor/edit/' + state.slug);
    }
  }, [state]);
  useEffect(() => () => { if (coverPreview) URL.revokeObjectURL(coverPreview); }, [coverPreview]);
  const update = (key, value) => setForm(old => ({ ...old, [key]: value, ...(key === 'title' && autoSlug ? { slug: slugify(value) } : {}) }));
  return <section className="editor wrap">
    <Link className="read back" href="/editor">← All posts</Link>
    <div className="section-head"><div><span className="eyebrow">{original ? 'EDIT POST' : 'NEW POST'}</span><h1>{original ? 'Edit blog' : 'New blog'}</h1></div>
      {original && <span className={form.status === 'published' ? 'badge published' : 'badge draft'}>{form.status === 'published' ? 'Published' : 'Draft'}</span>}</div>
    <p className="muted">Article likhein, format karein aur draft ya published post save karein.</p>
    {state.error && <p className="notice error" role="alert">{state.error}</p>}
    {state.success && <p className="notice" role="status">Post saved as {state.status}. {state.status === 'published' && <Link href={'/blog/' + state.slug} target="_blank">View article →</Link>} <Link href="/editor">Back to list</Link></p>}
    <form action={action} className="editor-form">
      <input type="hidden" name="original" value={original}/>
      <input type="hidden" name="coverId" value={form.coverId || ''}/>
      <input type="hidden" name="body" value={form.body}/>
      <label>Article title<input name="title" required value={form.title} onChange={e => update('title',e.target.value)}/></label>
      <label>URL slug<input name="slug" required readOnly={!!original} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} onChange={e => { setAutoSlug(false); update('slug',e.target.value); }}/></label>
      <label>SEO description <small>{form.description.length}/180</small><textarea name="description" required maxLength={180} rows={3} value={form.description} onChange={e => update('description',e.target.value)}/></label>
      <label>Publication date<input type="date" name="date" required value={form.date} onChange={e => update('date',e.target.value)}/></label>
      <label>Cover image<input ref={coverInput} type="file" name="cover" accept="image/jpeg,image/png,image/webp" onChange={e => setCoverPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : '')}/></label>
      <small className="muted">JPG, PNG or WebP · up to 5 MB</small>
      {(coverPreview || form.coverId) && <div className="cover-preview">
        <img src={coverPreview || '/media/' + form.coverId} alt="Cover preview"/>
        <button type="button" className="secondary" onClick={() => { if (coverInput.current) coverInput.current.value = ''; setCoverPreview(''); update('coverId',''); }}>Remove cover</button>
      </div>}
      <label>Image alt text<input name="coverAlt" value={form.coverAlt || ''} onChange={e => update('coverAlt',e.target.value)} placeholder="Describe the cover image"/></label>
      <div className="section-head"><strong>Article</strong><button type="button" className="secondary" onClick={() => setPreview(!preview)}>{preview ? 'Write' : 'Preview'}</button></div>
      <div hidden={preview}><RichEditor initialContent={form.body} onChange={body => update('body',body)}/></div>
      {preview && <div className="prose preview"><h2>{form.title}</h2><ReactMarkdown>{form.body}</ReactMarkdown></div>}
      <div className="actions"><Link href="/editor" className="button secondary">Cancel</Link><button name="status" value="draft" disabled={pending} className="secondary">Save draft</button><button name="status" value="published" disabled={pending}>{pending ? 'Saving…' : original && form.status === 'published' ? 'Update post' : 'Publish post'}</button></div>
    </form>
  </section>;
}
