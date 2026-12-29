// llms.txt edited in Contentful (project head, 30 Dec 2026): a long text field on Page SEO, used by
// one entry only, "llms.txt" (address /llms-txt), whose text the site serves at /llms.txt. A field
// on an existing type because Contentful's plan has no room for another content type.
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0029-llms-txt.cjs
// then npm run contentful:seed-llms-txt
// Content-model changes are only made through migration files like this one, never by hand.

module.exports = function (migration) {
  const pageSeo = migration.editContentType("pageSeo");
  pageSeo
    .createField("fileText")
    .name("File text (llms.txt only)")
    .type("Text")
    .validations([{ size: { max: 50000 } }]);
  pageSeo.changeFieldControl("fileText", "builtin", "multipleLine", {
    helpText:
      "Only for the llms.txt entry; leave empty on every page. The site shows this text at /llms.txt. Lines like {{blogs}} are replaced with the site's current list, so new ones appear by themselves: {{blogs}}, {{blog-categories}}, {{case-studies}}, {{products}}, {{events}}. Keep each on its own line.",
  });
};
