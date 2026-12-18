// Blog posts: Meta title and Meta description at the very top of the editor (project head,
// 18 Dec 2026), so FAQs sits right under the body.
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0023-post-meta-first.cjs
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const post = migration.editContentType("post");
  post.moveField("metaTitle").toTheTop();
  post.moveField("metaDescription").afterField("metaTitle");
};
