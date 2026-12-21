import { requireAuth } from '../../../lib/auth';
import Editor from '../Editor';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'New blog', robots: { index: false, follow: false } };

export default async function NewPostPage() {
  await requireAuth();
  return <Editor post={null}/>;
}
