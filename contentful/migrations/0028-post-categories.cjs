// Blog posts: "Categories" as checkboxes (project head, 22 Dec 2026), instead of linking a
// Category entry: one to three of a fixed list matching the studio's services (src/content/blog.ts,
// blogCategories; adding one means adding it there and in a new migration). Existing posts get
// the category they had (Design stays Design; the sample Engineering and Growth become Web
// Development and Digital Marketing); drafts stay drafts. The old "Category" link is no longer
// required and is read-only, kept so a site built before this change still shows its posts;
// delete it in a later migration once the new code is live.
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0028-post-categories.cjs
// Content-model changes are only made through migration files like this one, never by hand.

const CATEGORIES = ["Branding", "Design", "Web Development", "Digital Marketing", "SEO", "Software", "Mobile Apps", "AI Automation"];

// The old Category entries, by id, and their new category.
const FROM_ENTRY = {
  "category-design": "Design",
  "category-engineering": "Web Development",
  "category-growth": "Digital Marketing",
};

module.exports = function (migration) {
  const post = migration.editContentType("post");

  post
    .createField("categories")
    .name("Categories")
    .type("Array")
    .required(true)
    .items({ type: "Symbol", validations: [{ in: CATEGORIES }] })
    .validations([{ size: { min: 1, max: 3 }, message: "Tick one to three categories" }]);
  post.moveField("categories").afterField("excerpt");
  post.changeFieldControl("categories", "builtin", "checkbox", {
    helpText: "Tick one to three. The first one ticked shows on the post's card and above its title.",
  });

  post.editField("category").required(false).disabled(true);
  post.changeFieldControl("category", "builtin", "entryLinkEditor", {
    helpText: "Old field, no longer used: tick Categories above instead.",
  });

  migration.transformEntries({
    contentType: "post",
    from: ["category"],
    to: ["categories"],
    shouldPublish: "preserve",
    transformEntryForLocale: (fields, locale) => {
      const id = fields.category?.[locale]?.sys?.id;
      const category = id && FROM_ENTRY[id];
      return category ? { categories: [category] } : undefined;
    },
  });
};
