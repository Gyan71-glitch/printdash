import Post from '@/models/Post';
import connectToDatabase from './mongodb';
import { categoryFromSlug, tagsForCategory, LATEST_COUNT } from './categories';
import { DATA_IMAGE_MARKER, postImageSrc } from './postImage';

// Fields list pages need. Leaves out the article body, and swaps base64 featured
// images for a marker so the multi-MB data never leaves the database here.
const CARD_FIELDS = {
  title: 1, slug: 1, excerpt: 1, description: 1, author: 1, authorImageUrl: 1,
  tag: 1, section: 1, subType: 1, timeAgo: 1, isLive: 1, showInLatest: 1,
  order: 1, url: 1, createdAt: 1, updatedAt: 1,
  imageUrl: {
    $cond: [
      { $eq: [{ $substrBytes: [{ $ifNull: ['$imageUrl', ''] }, 0, 5] }, 'data:'] },
      DATA_IMAGE_MARKER,
      '$imageUrl',
    ],
  },
};

// Plain JSON for client components, with each image pointing at a URL it can load
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers read arbitrary post fields, as before
function toCards(posts: unknown[]): any[] {
  return (JSON.parse(JSON.stringify(posts)) as { _id: string; imageUrl?: string; updatedAt?: string }[])
    .map((p) => ({ ...p, imageUrl: postImageSrc(p) }));
}

export async function getPostsBySection(section: string) {
  try {
    await connectToDatabase();
    const posts = await Post.find({ section }, CARD_FIELDS).sort({ order: 1, createdAt: -1 }).lean();
    return toCards(posts);
  } catch (e) {
    console.error("Error fetching posts by section:", e);
    return [];
  }
}

// The homepage "Latest" section: the newest uploads, skipping posts an editor opted out
export async function getLatestPosts() {
  try {
    await connectToDatabase();
    const posts = await Post.find({ showInLatest: { $ne: false } }, CARD_FIELDS).sort({ createdAt: -1 }).limit(LATEST_COUNT).lean();
    return toCards(posts);
  } catch (e) {
    console.error("Error fetching latest posts:", e);
    return [];
  }
}

// Posts for a category page: every post tagged with that category, newest first.
// Returns null for a slug that isn't a category.
export async function getPostsByCategory(slug: string) {
  const name = categoryFromSlug(slug);
  if (!name) return null;

  try {
    await connectToDatabase();
    // Tolerates case/whitespace variants of older free-text tags ("politics", "Finance ")
    // and retired categories merged into this one ("IPO" posts show under Markets)
    const query = { tag: { $regex: `^\\s*(${tagsForCategory(name).join('|')})\\s*$`, $options: 'i' } };
    const posts = await Post.find(query, CARD_FIELDS).sort({ createdAt: -1 }).lean();
    return { name, posts: toCards(posts) };
  } catch (e) {
    console.error("Error fetching posts by category:", e);
    return { name, posts: [] };
  }
}

export async function getAllPosts() {
  try {
    await connectToDatabase();
    const posts = await Post.find({}, CARD_FIELDS).sort({ order: 1, createdAt: -1 }).lean();
    return toCards(posts);
  } catch (e) {
    console.error("Error fetching all posts:", e);
    return [];
  }
}

export async function getUniqueTags() {
  try {
    await connectToDatabase();
    const rawTags = await Post.distinct('tag') as string[];
    const rawSections = await Post.distinct('section') as string[];
    
    const structuralSections = ['main feed', 'main_feed', 'news flash', 'featured', 'ledger', 'visual', 'post'];
    
    return Array.from(new Set([...rawTags, ...rawSections]))
      .filter(Boolean)
      .filter(tag => !tag.startsWith('#'))
      .filter(tag => !structuralSections.includes(tag.toLowerCase()));
  } catch (e) {
    console.error("Error fetching unique tags:", e);
    return [];
  }
}

export async function searchPosts(query: string) {
  try {
    await connectToDatabase();
    const searchRegex = new RegExp(query, 'i');
    const posts = await Post.find({
      $or: [
        { title: searchRegex },
        { excerpt: searchRegex },
        { tag: searchRegex },
        { content: searchRegex }
      ]
    }, CARD_FIELDS).sort({ createdAt: -1 }).lean();
    return toCards(posts);
  } catch (e) {
    console.error("Error searching posts:", e);
    return [];
  }
}
