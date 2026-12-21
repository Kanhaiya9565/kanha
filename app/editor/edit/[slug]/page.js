import { notFound } from 'next/navigation';
import { requireAuth } from '../../../../lib/auth';
import { postBySlug } from '../../../../lib/posts';
import Editor from '../../Editor';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit blog', robots: { index: false, follow: false } };

export default async function EditPostPage({ params }) {
  await requireAuth();
  const { slug } = await params;
  const post = await postBySlug(slug);
  if (!post) notFound();
  return <Editor post={post}/>;
}
