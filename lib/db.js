import 'server-only';
import { MongoClient } from 'mongodb';

export async function database() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required.');
  if (!globalThis.fwgMongoClient) {
    const client = new MongoClient(uri);
    globalThis.fwgMongoClient = client.connect().catch(error => {
      globalThis.fwgMongoClient = null;
      throw error;
    });
  }
  const client = await globalThis.fwgMongoClient;
  return client.db(process.env.MONGODB_DB || 'fwg_blog');
}
