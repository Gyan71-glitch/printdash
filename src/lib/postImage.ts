// Featured images uploaded in the admin panel are stored in MongoDB as base64
// data URIs. Putting those straight into the HTML made section pages several MB
// and slow enough to hit the host's 30 s limit, so pages link to
// /api/post-image/<id> instead, which serves the decoded bytes with long caching.

export const DATA_IMAGE_MARKER = "__data_image__"

type ImagePost = { _id: unknown; imageUrl?: string | null; updatedAt?: string | Date }

export function isDataImage(url?: string | null) {
  return !!url && (url === DATA_IMAGE_MARKER || url.startsWith("data:"))
}

// The src to render for a post's featured image. `?v=` changes whenever the post
// is saved, so a replaced image is never served from a stale cache.
export function postImageSrc(post: ImagePost): string | undefined {
  if (!isDataImage(post.imageUrl)) return post.imageUrl || undefined
  const v = post.updatedAt ? new Date(post.updatedAt).getTime() : 0
  return `/api/post-image/${String(post._id)}?v=${v}`
}
