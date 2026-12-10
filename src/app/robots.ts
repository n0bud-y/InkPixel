import type { MetadataRoute } from "next";
import { indexable } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

// Paths no crawler should visit.
const privatePaths = ["/api/", "/admin", "/entry/"];

// Search and AI crawlers, named so AI search can find the site (SEO team's robots.txt, Dec 2026).
// A bot named in its own group skips the "*" group, so each group repeats the private paths.
const allowedBots = [
  "GPTBot",
  "Claude",
  "Gemini",
  "DAI-SearchBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Google-Extended",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "CCBot",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "YouBot",
];

// Archive, plagiarism-check and email-harvesting bots: blocked from the whole site.
const blockedBots = [
  "ia_archiver",
  "ia_archiver-web.archive.org",
  "TurnitinBot",
  "TurnitinBot/2.1",
  "SurveyBot",
  "EmailWolf",
  "EmailSiphon",
  "EmailCollector",
  "AboutUsBot",
  "robtexbot",
];

export default function robots(): MetadataRoute.Robots {
  // Crawling is allowed unless indexing is blocked on this copy of the site (see `indexable`).
  if (!indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      ...allowedBots.map((userAgent) => ({ userAgent, allow: "/", disallow: privatePaths })),
      { userAgent: blockedBots, disallow: "/" },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
