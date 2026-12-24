import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { env } from "@/env";

// Contentful's publish webhook (P3-03, 22 Dec 2026). Contentful calls POST /api/revalidate whenever
// something is published, unpublished, archived, or deleted, with the secret key
// (CONTENTFUL_WEBHOOK_SECRET in the server's .env) in an X-Webhook-Secret header. The site then marks
// all its Contentful content as out of date, so the next visit to a page fetches it fresh: a new blog
// post shows at once on /blogs, its category pages, "Keep reading", and the sitemap, not within the
// hour (src/contentful/client.ts; the hourly refresh stays as the backup). Everything is refreshed,
// not only the type that changed: a post also shows its author, SEO entry, and images, and
// publishing is rare. Without the secret set, the route is switched off.

// Every cache tag the Contentful queries use (src/contentful/queries/); a new one is added here too.
const tags = ["post", "caseStudy", "product", "pageSeo", "asset"];

// Compares the keys in constant time, so their length is all a wrong guess can learn.
function isSecret(given: string | null, secret: string) {
  const a = Buffer.from(given ?? "");
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function POST(request: Request) {
  const secret = env.CONTENTFUL_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: "Webhook not set up" }, { status: 501 });
  if (!isSecret(request.headers.get("x-webhook-secret"), secret)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Expired straight away (not served stale while it refreshes): the next visitor sees the change.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  // Shown in Contentful's webhook activity log.
  return Response.json({ revalidated: tags, topic: request.headers.get("x-contentful-topic") });
}
