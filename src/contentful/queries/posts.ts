import "server-only";
import { cache } from "react";
import { ContentfulError, contentfulQuery } from "@/contentful/client";
import type { RichTextLinks, RichTextNode } from "@/contentful/rich-text";
import { blogCategories } from "@/content/blog";
import { IMAGE_FIELDS, toImage, type AssetData, type ContentfulImage } from "./case-studies";

// A blog post as shown on article cards (home page "From the studio.", the blog listing,
// related posts).
export type PostSummary = {
  title: string;
  slug: string;
  href: string;
  /** The first ticked category (its card, breadcrumb, and related posts go by it). */
  category: string;
  categorySlug: string;
  /** Every ticked category, in the order of the list (the post shows on each one's page). */
  categories: Category[];
  excerpt: string | null;
  coverImage: ContentfulImage | null;
  /** ISO date, e.g. "2026-03-01". */
  publishedDate: string;
  updatedDate: string | null;
  readingMinutes: number;
  /** The post's own meta title and description, when it has them (migration 0022). */
  meta: { title: string | null; description: string | null };
};

export type Category = { title: string; slug: string; href: string };

type PostsData = {
  postCollection: {
    items: ({
      title: string | null;
      slug: string | null;
      excerpt: string | null;
      publishedDate: string | null;
      updatedDate: string | null;
      categories: (string | null)[] | null;
      coverImage: AssetData;
      metaTitle: string | null;
      metaDescription: string | null;
      body: { json: RichTextNode } | null;
    } | null)[];
  };
};

// The blog lists every post from one query, newest first; past about 100 posts, page through
// Contentful instead (and the listing's pages with it).
const POSTS = /* GraphQL */ `
  query Posts($limit: Int!) {
    postCollection(limit: $limit, order: [publishedDate_DESC]) {
      items {
        title
        slug
        excerpt
        publishedDate
        updatedDate
        categories
        coverImage {
          ...ImageFields
        }
        metaTitle
        metaDescription
        body {
          json
        }
      }
    }
  }
  ${IMAGE_FIELDS}
`;

const WORDS_PER_MINUTE = 200;

// Reading time from the article text, rounded up, at least one minute.
function readingMinutes(node: RichTextNode | undefined): number {
  const words = (current: RichTextNode | undefined): number =>
    (current?.value?.split(/\s+/).filter(Boolean).length ?? 0) +
    (current?.content ?? []).reduce((total, child) => total + words(child), 0);
  return Math.max(1, Math.ceil(words(node) / WORDS_PER_MINUTE));
}

// True when the space doesn't have the blog content model yet (migration not run).
const isMissingPostType = (error: unknown) =>
  error instanceof ContentfulError &&
  error.messages.some((message) => message.includes('Cannot query field "postCollection"'));

const asCategory = ({ title, slug }: { title: string; slug: string }): Category => ({ title, slug, href: `/blogs/category/${slug}` });

// A post's ticked categories (their titles, migration 0028), as the blog's categories in the
// order of the list (src/content/blog.ts); titles not on the list are skipped.
const toCategories = (ticked: (string | null)[] | null | undefined): Category[] =>
  blogCategories.filter(({ title }) => ticked?.includes(title)).map(asCategory);

// The newest published posts (all of them, up to 100, by default). Incomplete entries (e.g. no
// category ticked) are skipped rather than shown half-empty. Before the
// blog content model exists, returns none with a warning (an expected setup state, not an error).
export const getPosts = cache(async (limit = 100): Promise<PostSummary[]> => {
  let data: PostsData;
  try {
    data = await contentfulQuery<PostsData>(POSTS, { variables: { limit }, tags: ["post"] });
  } catch (error) {
    if (!isMissingPostType(error)) throw error;
    console.warn(
      "Contentful has no blog post type yet, so no posts are shown. Run: npm run contentful:migrate -- contentful/migrations/0001-blog-model.cjs",
    );
    return [];
  }

  return data.postCollection.items.flatMap((item) => {
    const categories = toCategories(item?.categories);
    const category = categories[0];
    if (!item?.title || !item.slug || !item.publishedDate || !category) return [];
    return [
      {
        title: item.title,
        slug: item.slug,
        href: `/blogs/${item.slug}`,
        category: category.title,
        categorySlug: category.slug,
        categories,
        excerpt: item.excerpt,
        coverImage: toImage(item.coverImage),
        publishedDate: item.publishedDate,
        updatedDate: item.updatedDate,
        readingMinutes: readingMinutes(item.body?.json),
        meta: { title: item.metaTitle?.trim() || null, description: item.metaDescription?.trim() || null },
      },
    ];
  });
});

// The home page's newest posts.
export const getLatestPosts = (limit = 3) => getPosts(limit);

// The categories that have posts, in the order of their newest post.
export async function getCategories(): Promise<Category[]> {
  const posts = await getPosts();
  const seen = new Map<string, Category>();
  for (const post of posts) for (const category of post.categories) if (!seen.has(category.slug)) seen.set(category.slug, category);
  return [...seen.values()];
}

/** Whether a post is in a category (any of its ticked ones). */
export const isInCategory = (post: Pick<PostSummary, "categories">, slug: string) =>
  post.categories.some((category) => category.slug === slug);

// One of the blog's categories (src/content/blog.ts), or null when there is no such category (one
// without posts still has its page, which says so).
export async function getCategory(slug: string): Promise<Category | null> {
  const category = blogCategories.find((item) => item.slug === slug);
  return category ? asCategory(category) : null;
}

// --- One article ------------------------------------------------------------------------------

export type Author = {
  name: string;
  role: string | null;
  bio: string | null;
  photo: ContentfulImage | null;
  links: string[];
};

export type Post = PostSummary & {
  body: RichTextNode;
  links: RichTextLinks;
  author: Author | null;
  /** The post's own questions and answers (migration 0021); empty when none. */
  faqs: PostFaq[];
  /** The post's own meta title and description (migration 0022): first choice, before the SEO
   *  entry's. */
  meta: { title: string | null; description: string | null };
  /** The linked SEO entry: the title is used as typed; canonical replaces the page's address. */
  seo: {
    title: string | null;
    description: string | null;
    canonical: string | null;
    image: ContentfulImage | null;
    noIndex: boolean;
    /** Schema pasted by editors (JSON-LD, migration 0008), as stored; read with customSchema(). */
    jsonLd: unknown;
    /** The focus keyword first, then the other keywords (migration 0020); empty when none. */
    keywords: string[];
  };
};

type PostData = {
  postCollection: {
    items: ({
      title: string | null;
      slug: string | null;
      excerpt: string | null;
      publishedDate: string | null;
      updatedDate: string | null;
      categories: (string | null)[] | null;
      coverImage: AssetData;
      author: {
        name: string | null;
        role: string | null;
        bio: string | null;
        links: string[] | null;
        photo: AssetData;
      } | null;
      metaTitle: string | null;
      metaDescription: string | null;
      body: {
        json: RichTextNode;
        links: {
          assets: { block: ((AssetData & { sys: { id: string } }) | null)[] };
          entries: {
            hyperlink: ({ __typename: string; sys: { id: string }; slug?: string | null } | null)[];
          };
        };
      } | null;
      seo: {
        title: string | null;
        description: string | null;
        canonical: string | null;
        noIndex: boolean | null;
        image: AssetData;
        jsonLd: unknown;
      } | null;
    } | null)[];
  };
};

const POST = /* GraphQL */ `
  query Post($slug: String!) {
    postCollection(where: { slug: $slug }, limit: 1) {
      items {
        title
        slug
        excerpt
        publishedDate
        updatedDate
        categories
        coverImage {
          ...ImageFields
        }
        author {
          name
          role
          bio
          links
          photo {
            ...ImageFields
          }
        }
        metaTitle
        metaDescription
        body {
          json
          links {
            assets {
              block {
                sys {
                  id
                }
                ...ImageFields
              }
            }
            entries {
              hyperlink {
                __typename
                sys {
                  id
                }
                ... on Post {
                  slug
                }
                ... on CaseStudy {
                  slug
                }
              }
            }
          }
        }
        seo {
          title
          description
          canonical
          noIndex
          image {
            ...ImageFields
          }
          jsonLd
        }
      }
    }
  }
  ${IMAGE_FIELDS}
`;

// Where a link to another entry goes: posts and case studies; other entries aren't linked.
const entryHref = (entry: { __typename: string; slug?: string | null }) =>
  !entry.slug ? null : entry.__typename === "Post" ? `/blogs/${entry.slug}` : entry.__typename === "CaseStudy" ? `/case-studies/${entry.slug}` : null;

type KeywordFields = { focusKeyword: string | null; keywords: (string | null)[] | null };

type PostKeywordsData = {
  postCollection: { items: ((KeywordFields & { seo: KeywordFields | null }) | null)[] };
};

// Separate from POST, so posts still show if Contentful doesn't have the keyword fields yet. The
// post's own keywords (migration 0026, at the top of the editor) and its SEO entry's (0020).
const POST_KEYWORDS = /* GraphQL */ `
  query PostKeywords($slug: String!) {
    postCollection(where: { slug: $slug }, limit: 1) {
      items {
        focusKeyword
        keywords
        seo {
          focusKeyword
          keywords
        }
      }
    }
  }
`;

// True when the post or SEO type doesn't have the keyword fields yet (migrations 0020, 0026).
const isMissingKeywordFields = (error: unknown) =>
  error instanceof ContentfulError &&
  error.messages.some((message) => /Cannot query field "(focusKeyword|keywords)"/.test(message));

// A post's keywords: its own focus keyword and other keywords first, then its SEO entry's, trimmed
// and without repeats. Before the keyword fields exist, none, with a warning.
async function getPostKeywords(slug: string): Promise<string[]> {
  let data: PostKeywordsData;
  try {
    data = await contentfulQuery<PostKeywordsData>(POST_KEYWORDS, {
      variables: { slug },
      tags: ["post", `post:${slug}`],
    });
  } catch (error) {
    if (!isMissingKeywordFields(error)) throw error;
    console.warn(
      "Contentful has no blog keyword fields yet, so posts have no keywords. Run migrations 0020-seo-keywords.cjs and 0026-post-keywords.cjs (npm run contentful:migrate -- contentful/migrations/<file>).",
    );
    return [];
  }
  const post = data.postCollection.items[0];
  const seo = post?.seo;
  const keywords = [post?.focusKeyword, ...(post?.keywords ?? []), seo?.focusKeyword, ...(seo?.keywords ?? [])].flatMap(
    (keyword) => keyword?.trim() || [],
  );
  return [...new Set(keywords)];
}

export type PostFaq = { question: string; answer: string[] };

type PostFaqsData = {
  postCollection: { items: ({ faqs: { json: RichTextNode } | null } | null)[] };
};

// Separate from POST, so posts still show if Contentful doesn't have the FAQs field yet.
const POST_FAQS = /* GraphQL */ `
  query PostFaqs($slug: String!) {
    postCollection(where: { slug: $slug }, limit: 1) {
      items {
        faqs {
          json
        }
      }
    }
  }
`;

const MAX_FAQS = 10;

// True when the post type doesn't have the FAQs field yet (migration 0021 not run).
const isMissingFaqFields = (error: unknown) =>
  error instanceof ContentfulError && error.messages.some((message) => message.includes('Cannot query field "faqs"'));

// A node's text, links included.
const textOf = (node: RichTextNode): string =>
  node.nodeType === "text" ? (node.value ?? "") : (node.content ?? []).map(textOf).join("");

const headings = new Set(["heading-2", "heading-3", "heading-4"]);
// A title over the questions, e.g. pasted with them from a document.
const sectionTitle = /^(frequently asked questions|faqs?)\s*:?$/i;
// Every piece of text in the line is bold.
const allBold = (node: RichTextNode) =>
  (node.content ?? []).every((child) => child.nodeType !== "text" || !child.value?.trim() || child.marks?.some(({ type }) => type === "bold"));

// The FAQs field, typed or pasted from Google Docs or Word (migrations 0021, 0027): a question is
// a heading, or a bold line or bullet ending in "?", and the text after it is its answer. Lists
// are read item by item (bulleted headings count as headings). A section title ("Frequently
// Asked Questions"), text before the first question, and questions without an answer are
// skipped; at most 10.
export function faqsFromRichText(document: RichTextNode | undefined): PostFaq[] {
  const faqs: PostFaq[] = [];
  const read = (node: RichTextNode, inList: boolean) => {
    if (node.nodeType === "unordered-list" || node.nodeType === "ordered-list") {
      for (const item of node.content ?? []) for (const child of item.content ?? []) read(child, true);
      return;
    }
    const text = textOf(node).replace(/\s+/g, " ").trim();
    if (!text) return;
    const heading = headings.has(node.nodeType);
    if (heading && sectionTitle.test(text)) return;
    if (heading || (text.endsWith("?") && (inList || allBold(node)))) faqs.push({ question: text, answer: [] });
    else faqs.at(-1)?.answer.push(text);
  };
  for (const node of document?.content ?? []) read(node, false);
  return faqs.filter(({ answer }) => answer.length > 0).slice(0, MAX_FAQS);
}

// A post's questions and answers, in the editor's order. Before the FAQs field exists, none,
// with a warning.
async function getPostFaqs(slug: string): Promise<PostFaq[]> {
  let data: PostFaqsData;
  try {
    data = await contentfulQuery<PostFaqsData>(POST_FAQS, {
      variables: { slug },
      tags: ["post", `post:${slug}`],
    });
  } catch (error) {
    if (!isMissingFaqFields(error)) throw error;
    console.warn(
      "Contentful's blog post type has no FAQs field yet, so posts have no FAQs. Run: npm run contentful:migrate -- contentful/migrations/0021-post-faqs.cjs",
    );
    return [];
  }
  return faqsFromRichText(data.postCollection.items[0]?.faqs?.json);
}

// A published post with everything its page shows, or null when there is no such post. Cached
// per request, so the page and its metadata share one query.
export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const [data, keywords, faqs] = await Promise.all([
    contentfulQuery<PostData>(POST, {
      variables: { slug },
      tags: ["post", `post:${slug}`],
    }),
    getPostKeywords(slug),
    getPostFaqs(slug),
  ]);
  const item = data.postCollection.items[0];
  const categories = toCategories(item?.categories);
  const category = categories[0];
  if (!item?.title || !item.slug || !item.publishedDate || !category || !item.body) return null;

  const images = new Map(
    item.body.links.assets.block.flatMap((asset) => {
      const image = asset && toImage(asset);
      return asset && image ? [[asset.sys.id, image] as const] : [];
    }),
  );
  const hrefs = new Map(
    item.body.links.entries.hyperlink.flatMap((entry) => {
      const href = entry && entryHref(entry);
      return entry && href ? [[entry.sys.id, href] as const] : [];
    }),
  );

  return {
    title: item.title,
    slug: item.slug,
    href: `/blogs/${item.slug}`,
    category: category.title,
    categorySlug: category.slug,
    categories,
    excerpt: item.excerpt,
    coverImage: toImage(item.coverImage),
    publishedDate: item.publishedDate,
    updatedDate: item.updatedDate,
    readingMinutes: readingMinutes(item.body.json),
    body: item.body.json,
    links: { images, hrefs },
    faqs,
    meta: { title: item.metaTitle?.trim() || null, description: item.metaDescription?.trim() || null },
    author: item.author?.name
      ? {
          name: item.author.name,
          role: item.author.role,
          bio: item.author.bio,
          photo: toImage(item.author.photo),
          links: item.author.links ?? [],
        }
      : null,
    seo: {
      title: item.seo?.title ?? null,
      description: item.seo?.description ?? null,
      canonical: item.seo?.canonical ?? null,
      image: toImage(item.seo?.image ?? null),
      noIndex: item.seo?.noIndex ?? false,
      jsonLd: item.seo?.jsonLd ?? null,
      keywords,
    },
  };
});
