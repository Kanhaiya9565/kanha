import { imageData } from '../../../lib/posts';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(request, { params }) {
  const { id } = await params;
  const data = await imageData(id);
  if (!data) return new Response('Image not found', { status: 404 });
  return new Response(new Uint8Array(data), { headers: {
    'Content-Type': 'image/webp',
    'Cache-Control': 'public, max-age=31536000, immutable'
  } });
}
