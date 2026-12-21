// Site-wide settings. Static content: edited in code, not in Contentful.
export const siteConfig = {
  name: "Ink Pixel Studios",
  /** The default search description (home page, and pages without their own). Stand-in, issue I9. */
  description:
    "Ink Pixel Studios is a digital studio in Karachi building websites, apps, custom software, brands, and AI automation for businesses worldwide.",
  /** The live site's address, for canonical URLs, share links, the sitemap, and structured data,
   *  on every deployment (previews and the demo point to the live site). */
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://inkpixelstudios.com",
  email: "info@inkpixelstudios.com",
  /** The studio's phone (26 Oct 2026, from the project head; was the old site's US number): as
   *  shown, for tel: links, and as written in the structured data. */
  phone: { display: "+92 370 3440141", tel: "+923703440141", schema: "+92-370-3440141" },
  /** Short line about the studio (footer). */
  tagline: "A digital studio building software, brands and experiences from Karachi for the world.",
  address: "Office 308, 3rd Floor, Anum Empire, Shahra-e-Faisal, Jinnah Housing Society Karachi, 74200",
  /** The same office, as structured data (schema.org) needs it. The position is the About page's
   *  map link (plus code V38J+R9 Karachi). */
  office: {
    streetAddress: "Office 308, 3rd Floor, Anum Empire, Shahra-e-Faisal, Jinnah Housing Society",
    addressLocality: "Karachi",
    addressRegion: "Sindh",
    postalCode: "74200",
    addressCountry: "PK",
    latitude: 24.86706,
    longitude: 67.08094,
  },
  /** The studio's social profiles, in display order: the icons in the footer and contact cards
   *  (SocialLinks) and structured data (`sameAs`). Add Behance, Clutch, … here. */
  socialProfiles: [
    "https://www.facebook.com/inkpixelstudios/",
    "https://www.linkedin.com/company/ink-pixel-studios/",
    "https://www.instagram.com/ink_pixel_studios/",
    "https://www.tiktok.com/@ink.pixel.studios",
    "https://www.youtube.com/@inkpixelstudios",
    // The studio's Google profile (share link, 17 Nov 2026).
    "https://share.google/lPsyJZ0wuWoJVJ2gz",
  ] as string[],
  /** More addresses of the same profiles, for structured data only (`sameAs`), not shown as icons
   *  (SEO team's schema, 11 Dec 2026). */
  schemaProfiles: [
    "https://pk.linkedin.com/company/ink-pixel-studios",
    "https://www.youtube.com/channel/UC4rOXZZONT0PlfQR9iFREcw",
  ] as string[],
  /** Opening hours in the structured data: every day, all day (SEO team's schema, 11 Dec 2026). */
  openingHours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
};

/** Parts of the site that can be switched off until they are ready. */
export const features = {
  /** The blog pages ("Insights"): /blogs, the posts, and the categories, and their place in the
   *  sitemap. Off, they show 404 (project head, 23 Oct 2026). On since 18 Dec 2026 (project head). */
  blog: true,
  /** The Insights sections (latest posts) on Home, About, and the service pages. Off (project
   *  head, 18 Dec 2026); set to true to show them. The menu's Blogs link follows `blog`. */
  blogLinks: false,
};

// The header menu (desktop and phone). "Our Work" is the case studies; the URLs stay descriptive
// for SEO. Products is off the menu and Blogs takes its place (project head, 19 Dec 2026);
// Products stays in the footer and the sitemap.
export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/industries", label: "Industries" },
  { href: "/technologies", label: "Technologies" },
  { href: "/blogs", label: "Blogs" },
  // Events (28 Nov 2026, project head).
  { href: "/events", label: "Events" },
  { href: "/case-studies", label: "Our Work" },
].filter(({ href }) => features.blog || href !== "/blogs");

export const contactCta = { href: "/contact", label: "Get in touch" } as const;

// Footer link columns. Services: the seven core service pages (/services/<core>, as in
// src/content/services.ts).
export const footerNav = {
  sitemap: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/services", label: "Services" },
    { href: "/products", label: "Products" },
    { href: "/case-studies", label: "Work" },
    { href: "/contact", label: "Contact" },
  ],
  services: [
    { href: "/services/branding", label: "Branding" },
    { href: "/services/design", label: "Design" },
    { href: "/services/development", label: "Development" },
    { href: "/services/marketing", label: "Marketing" },
    { href: "/services/software", label: "Software" },
    { href: "/services/applications", label: "Applications" },
    { href: "/services/ai-automation", label: "AI Automation" },
  ],
  legal: [
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/terms-and-conditions", label: "Terms and Conditions" },
    { href: "/refund-policy", label: "Refund Policy" },
  ],
} as const;
