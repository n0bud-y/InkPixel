// Blog keywords (project head, 18 Dec 2026): a focus keyword and other keywords on the SEO entry
// that a blog post links to, so the SEO team can record each post's keywords in Contentful. The
// site puts them in the post's <meta name="keywords"> and its BlogPosting schema ("keywords").
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0020-seo-keywords.cjs
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const seo = migration.editContentType("seo");

  seo.createField("focusKeyword").name("Focus keyword").type("Symbol").validations([{ size: { max: 100 } }]);
  seo
    .createField("keywords")
    .name("Other keywords")
    .type("Array")
    .items({ type: "Symbol", validations: [{ size: { max: 100 } }] })
    .validations([{ size: { max: 10 } }]);

  seo.moveField("focusKeyword").afterField("description");
  seo.moveField("keywords").afterField("focusKeyword");

  seo.changeFieldControl("focusKeyword", "builtin", "singleLine", {
    helpText: "Blog posts: the main search phrase this post targets, e.g. website design in Karachi.",
  });
  seo.changeFieldControl("keywords", "builtin", "tagEditor", {
    helpText: "Blog posts: up to 10 related search phrases. Type one and press Enter.",
  });
};
