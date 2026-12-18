// Blog FAQs (project head, 18 Dec 2026): each blog post can have its own questions and answers,
// shown in an FAQ section after the article and as FAQPage schema. One rich-text field on the
// post: each question is a Heading 3 and its answer the paragraphs under it. (Not a separate FAQ
// content type: the space is at its plan's limit of 25 content types.)
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0021-post-faqs.cjs
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const post = migration.editContentType("post");
  post
    .createField("faqs")
    .name("FAQs")
    .type("RichText")
    .validations([
      { enabledMarks: [], message: "Plain text only" },
      { enabledNodeTypes: ["heading-3", "hyperlink"], message: "Questions as Heading 3, answers as normal text" },
    ]);
  post.moveField("faqs").afterField("body");
  post.changeFieldControl("faqs", "builtin", "richTextEditor", {
    helpText:
      "Optional: up to 10 questions about this post. Write each question as Heading 3, then its answer as normal paragraphs under it. Empty: no FAQ section.",
  });
};
