// Blog posts: the "Excerpt" field is shown to editors as "Short description" (project head,
// 22 Dec 2026), so it's easy to find: it's the text under a post's title, on its card on the
// blog page, and the meta description when that's empty. The field id stays `excerpt`, so the
// site needs no change and the existing text stays.
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0025-post-short-description.cjs
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const post = migration.editContentType("post");
  post.editField("excerpt").name("Short description");
  post.changeFieldControl("excerpt", "builtin", "multipleLine", {
    helpText:
      "One or two sentences under the title on the post and on its card on the blog page. Up to 300 characters. Also the meta description when that's empty.",
  });
};
