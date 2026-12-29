import "server-only";
import { contentfulQuery } from "@/contentful/client";

type LlmsTextData = { pageSeoCollection: { items: ({ fileText: string | null } | null)[] } };

const LLMS_TEXT = /* GraphQL */ `
  query LlmsText {
    pageSeoCollection(where: { path: "/llms-txt" }, limit: 1) {
      items {
        fileText
      }
    }
  }
`;

/** The text of /llms.txt as the SEO team keeps it in Contentful (Page SEO → "llms.txt" → File text,
 *  migration 0029), or null when it's empty or can't be read. */
export async function getLlmsText(): Promise<string | null> {
  try {
    const data = await contentfulQuery<LlmsTextData>(LLMS_TEXT, { tags: ["pageSeo"] });
    return data.pageSeoCollection.items[0]?.fileText?.trim() || null;
  } catch (error) {
    console.error("llms.txt: could not load its text from Contentful; using the text in the code.", error);
    return null;
  }
}
