// The fixed list editors pick a post's category from. Each category page shows
// exactly the posts tagged with it. "Latest" is not a category: it's the homepage
// section of the newest posts, linked first in the navbar (the next six follow it).
export const CATEGORIES = [
  "Markets", "News", "Brands Story", "Politics", "Business", "Tech",
  "Global", "Asia News", "Luxe Insider", "Finance", "Policy", "Crypto",
  "Crime", "Investigations", "Dark Web", "Sports", "Automotive", "Education", "AI World",
] as const

export type Category = (typeof CATEGORIES)[number]

// Categories folded into another one. Posts still carrying the old tag show on the
// new category's page, and /category/<old> redirects there (next.config.ts).
export const RETIRED_CATEGORIES: Record<string, Category> = {
  IPO: "Markets",
  Economy: "Finance",
}

// The current category a stored tag belongs to, tolerating case/whitespace variants
// and retired names. Undefined for anything else.
export function canonicalCategory(tag: unknown): Category | undefined {
  if (typeof tag !== "string") return undefined
  const t = tag.trim().toLowerCase()
  return (
    CATEGORIES.find((c) => c.toLowerCase() === t) ??
    Object.entries(RETIRED_CATEGORIES).find(([old]) => old.toLowerCase() === t)?.[1]
  )
}

// Every stored tag that lands on this category's page: its own name plus retired ones
export function tagsForCategory(name: Category): string[] {
  return [name, ...Object.keys(RETIRED_CATEGORIES).filter((old) => RETIRED_CATEGORIES[old] === name)]
}

export const LATEST_COUNT = 6

export const NAV_CATEGORIES = ["Latest", ...CATEGORIES]

export function navHref(item: string) {
  return item === "Latest" ? "/#latest" : `/category/${categorySlug(item)}`
}

export function categorySlug(name: string) {
  return name.toLowerCase().replace(/ /g, "_")
}

export function categoryFromSlug(slug: string): Category | undefined {
  const s = slug.toLowerCase()
  return CATEGORIES.find((c) => categorySlug(c) === s)
}

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.includes(value as Category)
}
