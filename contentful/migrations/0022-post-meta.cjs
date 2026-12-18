// Blog meta title and description on the post itself (project head, 18 Dec 2026), so the SEO team
// sets them without opening the linked SEO entry. They come first: the post's meta title, then the
// SEO entry's, then the post's title; the same for the description, then the excerpt.
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0022-post-meta.cjs
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const post = migration.editContentType("post");

  post.createField("metaTitle").name("Meta title").type("Symbol").validations([{ size: { max: 60 } }]);
  post.createField("metaDescription").name("Meta description").type("Symbol").validations([{ size: { max: 160 } }]);
  post.moveField("metaTitle").afterField("faqs");
  post.moveField("metaDescription").afterField("metaTitle");

  post.changeFieldControl("metaTitle", "builtin", "singleLine", {
    helpText:
      "The full title in search results and the browser tab, used exactly as typed. Up to 60 characters. Empty: the post's title.",
  });
  post.changeFieldControl("metaDescription", "builtin", "singleLine", {
    helpText: "The text under the title in search results and shared links. Up to 160 characters. Empty: the excerpt.",
  });
};
