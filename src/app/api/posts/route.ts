import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';

export const dynamic = "force-dynamic";


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const section = searchParams.get('section');

    await connectToDatabase();

    const query = section ? { section } : {};
    const posts = await Post.find(query).sort({ order: 1, createdAt: -1 });

    return NextResponse.json({ success: true, data: posts });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// Read-only. Creating, editing and deleting posts goes through /api/admin/posts,
// which requires an admin session; this route used to accept them from anyone.
