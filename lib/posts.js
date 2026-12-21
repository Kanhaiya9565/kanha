import 'server-only';
import { database } from './db';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';

export const validSlug = slug => typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 100;
function postFromDocument(doc) {
  return { slug: doc.slug || doc._id, title: doc.title, description: doc.description, body: doc.body,
    date: doc.date, status: doc.status, updated: doc.updated || null, coverId: doc.coverId || null, coverAlt: doc.coverAlt || null };
}
export async function allPosts() {
  const db = await database();
  const docs = await db.collection('posts').find({}).sort({ date: -1, updated: -1 }).toArray();
  return docs.map(postFromDocument);
}
export async function postSummaries() {
  const db = await database();
  const docs = await db.collection('posts').find({}, { projection: { body: 0 } }).sort({ date: -1, updated: -1 }).toArray();
  return docs.map(postFromDocument);
}
export async function postBySlug(slug) {
  if (!validSlug(slug)) return null;
  const db = await database();
  const doc = await db.collection('posts').findOne({ _id: slug });
  return doc ? postFromDocument(doc) : null;
}
export async function removePost(slug) {
  if (!validSlug(slug)) throw Error('Invalid post.');
  const db = await database();
  const doc = await db.collection('posts').findOneAndDelete({ _id: slug });
  if (!doc) throw Error('Post not found.');
  if (doc.coverId) await db.collection('images').deleteOne({ _id: doc.coverId }).catch(() => {});
}
export async function publishedPosts() {
  const db = await database();
  const docs = await db.collection('posts').find({ status: 'published' }).sort({ date: -1, updated: -1 }).toArray();
  return docs.map(postFromDocument);
}
export async function publishedPost(slug) {
  if (!validSlug(slug)) return null;
  const db = await database();
  const doc = await db.collection('posts').findOne({ _id: slug, status: 'published' });
  return doc ? postFromDocument(doc) : null;
}
export async function storeImage(file) {
  if (!file || !file.size) return null;
  if (file.size > 5 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type))
    throw Error('Choose a JPG, PNG or WebP image up to 5 MB.');
  let data;
  try {
    data = await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
  } catch { throw Error('Could not read this image.'); }
  const id = randomUUID();
  const db = await database();
  await db.collection('images').insertOne({ _id: id, data, contentType: 'image/webp', createdAt: new Date() });
  return id;
}
export async function imageData(id) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) return null;
  const db = await database();
  const doc = await db.collection('images').findOne({ _id: id });
  if (!doc?.data) return null;
  return typeof doc.data.value === 'function' ? doc.data.value() : doc.data;
}
export async function storePost(post, originalSlug) {
  if (!validSlug(post.slug) || (originalSlug && originalSlug !== post.slug)) throw Error('Invalid URL slug.');
  const db = await database();
  const posts = db.collection('posts');
  if (originalSlug) {
    const result = await posts.updateOne({ _id: post.slug }, { $set: post });
    if (!result.matchedCount) throw Error('Post not found.');
  } else {
    try { await posts.insertOne({ _id: post.slug, ...post }); }
    catch (error) { if (error.code === 11000) throw Error('This URL slug already exists.'); throw error; }
  }
}
