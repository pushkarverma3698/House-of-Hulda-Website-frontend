/**
 * Build-time blog loader. Reads the markdown posts in `content/blog`, parses a
 * small YAML frontmatter block, and exposes a typed list + single-post lookup.
 * No runtime deps — posts are read once at build (SSG) via Node fs.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const BLOG_DIR = join(process.cwd(), "content", "blog");

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  keywords: string;
  updated: string;
  /** Photograph for link previews and structured data, under /public. */
  image: string;
  /** Groups posts so each can point to its neighbours. */
  topic: string;
}

export interface Post extends PostMeta {
  body: string;
}

/** Parse a simple `key: "value"` frontmatter block + body from raw markdown. */
function parse(raw: string, fallbackSlug: string): Post {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const front: Record<string, string> = {};
  let body = raw;

  if (match) {
    body = match[2];
    for (const line of match[1].split("\n")) {
      const idx = line.indexOf(":");
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      const value = line
        .slice(idx + 1)
        .trim()
        .replace(/^["']|["']$/g, "");
      if (key) front[key] = value;
    }
  }

  return {
    slug: front.slug || fallbackSlug,
    title: front.title || fallbackSlug,
    description: front.description || "",
    date: front.date || "",
    keywords: front.keywords || "",
    updated: front.updated || front.date || "",
    image: front.image || "/og.jpg",
    topic: front.topic || "",
    body: assertNoPlaceholders(body, front.slug || fallbackSlug),
  };
}

/** A `[FILL THIS IN]` left by whoever drafted the post must stop the build, not reach a guest. */
function assertNoPlaceholders(body: string, slug: string): string {
  const left = body.match(/\[[A-Z][^\]\n]*\](?!\()/);
  if (left) throw new Error(`content/blog/${slug}.md still has a placeholder: ${left[0]}`);
  return body.trim();
}

export function getAllPosts(): Post[] {
  const files = readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md"));
  return files
    .map((f) => parse(readFileSync(join(BLOG_DIR, f), "utf8"), f.replace(/\.md$/, "")))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): Post | null {
  return getAllPosts().find((p) => p.slug === slug) ?? null;
}

/** Posts to read next: the same topic first, then the newest. */
export function getRelatedPosts(post: PostMeta, count = 3): Post[] {
  const others = getAllPosts().filter((p) => p.slug !== post.slug);
  const near = others.filter((p) => p.topic === post.topic);
  return [...near, ...others.filter((p) => !near.includes(p))].slice(0, count);
}
