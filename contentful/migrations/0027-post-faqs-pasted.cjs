// Blog FAQs accept text pasted from Google Docs or Word (project head, 22 Dec 2026): bullets,
// numbered lists, headings 2–4, and bold, italic, or underlined text, instead of plain Heading 3
// and paragraphs only, which blocked publishing a post whose FAQs were pasted as bulleted
// headings. The site reads a heading, or a bold line or bullet ending in "?", as a question, and
// the text after it as its answer (faqsFromRichText in src/contentful/queries/posts.ts).
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0027-post-faqs-pasted.cjs
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const post = migration.editContentType("post");
  post.editField("faqs").validations([
    { enabledMarks: ["bold", "italic", "underline"], message: "Bold, italic, and underline only" },
    {
      enabledNodeTypes: ["heading-2", "heading-3", "heading-4", "unordered-list", "ordered-list", "hr", "hyperlink"],
      message: "Headings, lists, dividers, and links only (no images or tables)",
    },
  ]);
  post.changeFieldControl("faqs", "builtin", "richTextEditor", {
    helpText:
      "Optional: up to 10 questions about this post. Write each question as a heading (or a bold line or bullet ending in ?), then its answer as normal text under it. Pasting from Google Docs works. Empty: no FAQ section.",
  });
};
