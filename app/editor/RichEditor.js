'use client';
import { useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Markdown } from '@tiptap/markdown';
import { uploadInlineImage } from './actions';

export default function RichEditor({ initialContent, onChange }) {
  const fileInput = useRef(null);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: { openOnClick: false } }), Image, Markdown],
    content: initialContent || '',
    contentType: 'markdown',
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) => onChange(editor.getMarkdown()),
    editorProps: { attributes: { class: 'rich-content', 'aria-label': 'Article content' } },
  });

  function link() {
    const current = editor.getAttributes('link').href || '';
    const url = window.prompt('Link URL', current || 'https://');
    if (url === null) return;
    if (!url.trim()) { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
    if (editor.state.selection.empty && !current) {
      editor.chain().focus().insertContent({ type: 'text', text: url.trim(), marks: [{ type: 'link', attrs: { href: url.trim() } }] }).run();
    } else editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  }
  async function image(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true); setMessage('Uploading image…');
    try {
      const data = new FormData(); data.set('image', file);
      const result = await uploadInlineImage(data);
      if (result.error) { setMessage(result.error); return; }
      editor.chain().focus().setImage({ src: result.url, alt: file.name.replace(/\.[^.]+$/, '') }).run();
      setMessage('Image inserted.');
    } catch { setMessage('Image upload failed.'); }
    finally { setUploading(false); event.target.value = ''; }
  }
  const tools = editor ? [
    ['Bold', 'bold', () => editor.chain().focus().toggleBold().run()],
    ['Italic', 'italic', () => editor.chain().focus().toggleItalic().run()],
    ['Strike', 'strike', () => editor.chain().focus().toggleStrike().run()],
    ['H2', 'heading', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), { level: 2 }],
    ['H3', 'heading', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), { level: 3 }],
    ['Bullets', 'bulletList', () => editor.chain().focus().toggleBulletList().run()],
    ['Numbered', 'orderedList', () => editor.chain().focus().toggleOrderedList().run()],
    ['Quote', 'blockquote', () => editor.chain().focus().toggleBlockquote().run()],
    ['Link', 'link', link],
  ] : [];
  return <div className="rich-editor">
    <div className="rich-toolbar" role="toolbar" aria-label="Text formatting">
      {tools.map(([label, type, command, attrs]) => <button key={label} type="button"
        className={editor.isActive(type, attrs) ? 'tool active' : 'tool'}
        aria-pressed={editor.isActive(type, attrs)} onMouseDown={e => e.preventDefault()} onClick={command}>{label}</button>)}
      <button type="button" className="tool" disabled={!editor || uploading} onMouseDown={e => e.preventDefault()} onClick={() => fileInput.current?.click()}>Image</button>
      <button type="button" className="tool" disabled={!editor?.can().undo()} onMouseDown={e => e.preventDefault()} onClick={() => editor.chain().focus().undo().run()}>Undo</button>
      <button type="button" className="tool" disabled={!editor?.can().redo()} onMouseDown={e => e.preventDefault()} onClick={() => editor.chain().focus().redo().run()}>Redo</button>
      <input ref={fileInput} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={image}/>
    </div>
    <EditorContent editor={editor}/>
    {message && <p className="muted rich-message" role="status">{message}</p>}
  </div>;
}
