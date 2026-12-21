import { postSummaries } from '../../lib/posts';
import { requireAuth } from '../../lib/auth';
import PostList from './PostList';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Blog editor', robots: { index: false, follow: false } };

export default async function EditorPage() {
  await requireAuth();
  return <PostList posts={await postSummaries()}/>;
}
