// One-time: adds the "llms.txt" entry (Page SEO, address /llms-txt), published, with the text from
// src/content/llms.ts, which the SEO team then edits in Contentful (Page SEO → llms.txt → File text).
// Usage: npm run contentful:seed-llms-txt   (needs the field: migration 0029)
// The entry has a fixed id, so running it again changes nothing.
import { llmsText } from "../src/content/llms.ts";

const {
  CONTENTFUL_SPACE_ID: spaceId,
  CONTENTFUL_ENVIRONMENT: environmentId = "master",
  CONTENTFUL_MANAGEMENT_TOKEN: token,
} = process.env;

if (!spaceId || !token) {
  console.error("Missing CONTENTFUL_SPACE_ID or CONTENTFUL_MANAGEMENT_TOKEN in .env.local.");
  process.exit(1);
}

const base = `https://api.contentful.com/spaces/${spaceId}/environments/${environmentId}`;

async function cma(path, { method = "GET", body, headers = {} } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/vnd.contentful.management.v1+json", ...headers },
    body: body && JSON.stringify(body),
  });
  if (response.status === 404 && method === "GET") return null;
  if (!response.ok) throw new Error(`${method} ${path} failed: ${response.status} ${await response.text()}`);
  return response.json();
}

const id = "page-seo-llms-txt";
if (await cma(`/entries/${id}`)) {
  console.log("The llms.txt entry already exists: nothing changed.");
} else {
  const locale = (await cma("/locales")).items.find((item) => item.default).code;
  const fields = {
    name: "llms.txt",
    path: "/llms-txt",
    // Required by the content type, not shown anywhere.
    title: "llms.txt",
    description: "The site's guide for AI tools. Edit the File text field below.",
    fileText: llmsText,
  };
  const entry = await cma(`/entries/${id}`, {
    method: "PUT",
    headers: { "X-Contentful-Content-Type": "pageSeo" },
    body: { fields: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, { [locale]: value }])) },
  });
  await cma(`/entries/${id}/published`, { method: "PUT", headers: { "X-Contentful-Version": String(entry.sys.version) } });
  console.log("Created and published: Page SEO → llms.txt");
}
