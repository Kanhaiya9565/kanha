'use server';
import { revalidatePath } from 'next/cache';
import { storePost, storeImage, validSlug, removePost } from '../../lib/posts';
import { isAuthenticated } from '../../lib/auth';

const LOGGED_OUT = { error: 'Session khatam ho gaya. Dobara login karein.', loggedOut: true };

function refresh(slug) {
  revalidatePath('/');
  revalidatePath('/blog');
  if (slug) revalidatePath('/blog/' + slug);
  revalidatePath('/editor');
  revalidatePath('/sitemap.xml');
}

export async function savePost(previousState, formData) {
  if (!(await isAuthenticated())) return LOGGED_OUT;
  const get = key => String(formData.get(key) || '').trim();
  const title = get('title'), slug = get('slug'), description = get('description'), body = get('body');
  const original = get('original'), status = get('status') === 'published' ? 'published' : 'draft';
  const date = get('date');
  if (!title || !validSlug(slug) || !description || !body || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return { error: 'Title, valid URL, description, date aur article zaroor bharein.' };
  if (description.length > 180) return { error: 'SEO description must be 180 characters or fewer.' };
  try {
    const uploaded = await storeImage(formData.get('cover'));
    const coverId = uploaded || get('coverId') || null;
    const coverAlt = get('coverAlt') || title;
    const post = { title, slug, description, body, date, status, coverId, coverAlt, updated: new Date().toISOString() };
    await storePost(post, original);
    refresh(slug);
    return { success: true, slug, status, coverId, savedAt: Date.now() };
  } catch (e) {
    return { error: e.message || 'Could not save post.' };
  }
}

export async function deletePost(slug) {
  if (!(await isAuthenticated())) return LOGGED_OUT;
  if (!validSlug(slug)) return { error: 'Invalid post.' };
  try {
    await removePost(slug);
    refresh(slug);
    return { success: true };
  } catch (e) {
    return { error: e.message || 'Could not delete post.' };
  }
}

export async function uploadInlineImage(formData) {
  if (!(await isAuthenticated())) return LOGGED_OUT;
  try {
    const id = await storeImage(formData.get('image'));
    return id ? { url: '/media/' + id } : { error: 'Choose an image first.' };
  } catch (e) { return { error: e.message || 'Image upload failed.' }; }
}
