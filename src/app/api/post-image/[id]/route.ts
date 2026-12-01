import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';

// Serves a post's featured image when it is stored as a base64 data URI (see src/lib/postImage.ts).
// Links carry ?v=<updatedAt>, so the bytes for a given URL never change and can be cached for a year.
const CACHE = 'public, max-age=31536000, immutable';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return new NextResponse('Not found', { status: 404 });

  await connectToDatabase();
  const post = await Post.findById(id, { imageUrl: 1 }).lean<{ imageUrl?: string }>();
  const url = post?.imageUrl;
  if (!url) return new NextResponse('Not found', { status: 404 });

  // An editor may have switched the post to a normal image link since the page was rendered
  if (!url.startsWith('data:')) return NextResponse.redirect(new URL(url, req.url), 302);

  const match = url.match(/^data:(image\/[\w.+-]+);base64,([\s\S]*)$/);
  if (!match) return new NextResponse('Not found', { status: 404 });

  return new NextResponse(Buffer.from(match[2], 'base64'), {
    headers: {
      'Content-Type': match[1],
      'Cache-Control': CACHE,
      'Netlify-CDN-Cache-Control': `${CACHE}, durable`,
    },
  });
}
