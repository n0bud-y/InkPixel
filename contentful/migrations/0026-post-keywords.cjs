// Blog posts: Focus keyword and Other keywords on the post itself, under Meta title and Meta
// description at the top of the editor (project head, 22 Dec 2026), so the SEO team doesn't have
// to open the linked SEO entry. The page uses the post's keywords first, then the SEO entry's.
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0026-post-keywords.cjs
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const post = migration.editContentType("post");

  post.createField("focusKeyword").name("Focus keyword").type("Symbol").validations([{ size: { max: 100 } }]);
  post
    .createField("keywords")
    .name("Other keywords")
    .type("Array")
    .items({ type: "Symbol", validations: [{ size: { max: 100 } }] })
    .validations([{ size: { max: 10 } }]);
  post.moveField("focusKeyword").afterField("metaDescription");
  post.moveField("keywords").afterField("focusKeyword");

  post.changeFieldControl("focusKeyword", "builtin", "singleLine", {
    helpText: "The main search phrase this post targets, e.g. website design agency.",
  });
  post.changeFieldControl("keywords", "builtin", "tagEditor", {
    helpText: "Optional: up to 10 related search phrases. Type one and press Enter.",
  });
};
