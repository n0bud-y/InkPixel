import { blog } from "@/content/blog";
import { darENijaat } from "@/content/dar-e-nijaat";
import { events } from "@/content/events";
import { llmsText } from "@/content/llms";
import { getCaseStudies } from "@/contentful/queries/case-studies";
import { getLlmsText } from "@/contentful/queries/llms-txt";
import { getCategories, getPosts } from "@/contentful/queries/posts";
import { getProducts } from "@/contentful/queries/products";
import { absoluteUrl } from "@/lib/seo";
import { features } from "@/lib/site";

// /llms.txt (30 Dec 2026, SEO team, via the project head): a guide to the site for AI tools. The SEO
// team writes the text in Contentful (Page SEO → "llms.txt" → File text); a line such as {{blogs}} in
// it is replaced here with the site's current list, so a new blog post, case study, product, or event
// shows by itself. Like the pages, it is rebuilt when something is published in Contentful
// (/api/revalidate) and at least hourly.
export const dynamic = "force-static";
export const revalidate = 3600;

const line = (title: string, path: string, description: string | null) => {
  const clean = (text: string) => text.replace(/\s+/g, " ").trim();
  return `- [${clean(title).replace(/[[\]]/g, "")}](${absoluteUrl(path)})${description ? `: ${clean(description)}` : ""}`;
};

// What each {{marker}} stands for.
const lists: Record<string, () => Promise<string[]>> = {
  blogs: async () => (features.blog ? (await getPosts()).map(({ title, href, excerpt, meta }) => line(meta.title ?? title, href, meta.description ?? excerpt)) : []),
  "blog-categories": async () =>
    features.blog ? (await getCategories()).map(({ title, href }) => line(`${title} articles`, href, blog.categoryIntro.replace("{category}", title.toLowerCase()))) : [],
  "case-studies": async () => (await getCaseStudies()).map(({ title, href, excerpt }) => line(`${title} Case Study`, href, excerpt)),
  products: async () => (await getProducts()).map(({ name, href, excerpt }) => line(name, href, excerpt)),
  events: async () => [
    line(darENijaat.event.title, darENijaat.path, darENijaat.event.excerpt),
    ...events.map(({ title, slug, excerpt }) => line(title, `/events/${slug}`, excerpt)),
  ],
};

const MARKER = /^[ \t]*\{\{[ \t]*([a-z -]+?)[ \t]*\}\}[ \t]*$/i;

async function fill(text: string) {
  const lines = await Promise.all(
    text.split(/\r?\n/).map(async (row) => {
      const marker = MARKER.exec(row)?.[1].toLowerCase().replace(/\s+/g, "-");
      if (!marker) return [row];
      const list = lists[marker];
      if (!list) {
        console.warn(`llms.txt: {{${marker}}} isn't a list the site knows, so the line is left out.`);
        return [];
      }
      try {
        return await list();
      } catch (error) {
        console.error(`llms.txt: could not load the list {{${marker}}}.`, error);
        return [];
      }
    }),
  );
  return lines.flat().join("\n").trim();
}

export async function GET() {
  const text = await fill((await getLlmsText()) ?? llmsText);
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
