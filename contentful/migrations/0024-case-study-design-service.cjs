// Design core service (project head, 19 Dec 2026): case studies can be ticked "design", so the
// Design page (/services/design) and its service pages show their projects. Keeps the list in
// step with src/content/services.ts.
// Run once per environment: npm run contentful:migrate -- contentful/migrations/0024-case-study-design-service.cjs
// Content-model changes are only made through migration files like this one, never by hand.

const SERVICES = ["branding", "design", "development", "marketing", "software", "applications", "ai-automation"];

module.exports = function (migration) {
  const caseStudy = migration.editContentType("caseStudy");
  caseStudy.editField("services").items({ type: "Symbol", validations: [{ in: SERVICES }] });
};
