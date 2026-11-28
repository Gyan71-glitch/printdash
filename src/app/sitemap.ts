import { MetadataRoute } from 'next'
import { getAllPosts } from '@/lib/posts'
import { CATEGORIES, categorySlug } from '@/lib/categories'
import { SITE_URL } from '@/lib/site'

export const revalidate = 3600; // Rebuild hourly so new articles appear without a deploy

type SitemapPost = { slug?: string; _id: string; updatedAt?: string; createdAt?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts: SitemapPost[] = await getAllPosts();
  const newest = posts.reduce<Date | undefined>((max, p) => {
    const d = new Date(p.updatedAt || p.createdAt || 0);
    return !max || d > max ? d : max;
  }, undefined);

  const postUrls = posts.map((post) => ({
    url: `${SITE_URL}/article/${post.slug || post._id}`,
    lastModified: new Date(post.updatedAt || post.createdAt || Date.now()),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const categoryUrls = CATEGORIES.map((name) => ({
    url: `${SITE_URL}/category/${categorySlug(name)}`,
    lastModified: newest,
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }));

  return [
    { url: SITE_URL, lastModified: newest, changeFrequency: 'hourly', priority: 1 },
    ...categoryUrls,
    { url: `${SITE_URL}/brands-policy`, changeFrequency: 'yearly', priority: 0.3 },
    ...postUrls,
  ];
}
