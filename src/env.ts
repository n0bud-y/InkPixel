import { createEnv } from "@t3-oss/env-nextjs";
import * as z from "zod";

// Every environment variable the app reads is declared and validated here.
// Server variables throw if client code tries to read them.
export const env = createEnv({
  server: {
    CONTENTFUL_SPACE_ID: z.string().min(1),
    CONTENTFUL_ENVIRONMENT: z.string().min(1).default("master"),
    CONTENTFUL_DELIVERY_TOKEN: z.string().min(1),
    CONTENTFUL_PREVIEW_TOKEN: z.string().min(1),
    /** The key Contentful's publish webhook sends to /api/revalidate (X-Webhook-Secret header), so
     *  published changes show at once; at least 32 characters. Without it the route is switched off
     *  and content refreshes within the hour. */
    CONTENTFUL_WEBHOOK_SECRET: z.string().min(32).optional(),
    // The contact forms' email (src/lib/send-enquiry.ts). All optional: without SMTP settings the
    // site sends through the server's own sendmail program (as PHP's mail() does on cPanel).
    SENDMAIL_PATH: z.string().min(1).default("/usr/sbin/sendmail"),
    /** Where enquiries are also saved (one JSON line each); data/submissions.log when unset. */
    SUBMISSIONS_LOG: z.string().min(1).optional(),
    SMTP_HOST: z.string().min(1).optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(465),
    SMTP_USER: z.string().min(1).optional(),
    SMTP_PASSWORD: z.string().min(1).optional(),
    /** Where enquiries go; the studio's address (siteConfig.email) when unset. */
    CONTACT_TO: z.email().optional(),
    // The admin dashboard (/admin, src/lib/admin/). The first admin: signing in with these creates
    // that account while there are no admins yet; after that, admins are added in the dashboard.
    ADMIN_EMAIL: z.email().optional(),
    ADMIN_PASSWORD: z.string().min(8).optional(),
    /** Signs the admins' login cookie; at least 32 characters. Without it, a random one is made
     *  each time the server starts (everyone is signed out on a restart). */
    ADMIN_SESSION_SECRET: z.string().min(32).optional(),
    /** Where the dashboard keeps its data (admins, form links, leads); data/ in the app's folder
     *  when unset. */
    DATA_DIR: z.string().min(1).optional(),
    // Event registrations' live Google Sheet (src/lib/registrations/store.ts), both needed: the web
    // app address of the script inside the sheet (scripts/event-registrations.gs) and the secret it
    // shows in setup. Without them registrations are still saved on the server, and are sent once
    // both are set.
    EVENT_SHEET_URL: z.url().optional(),
    EVENT_SHEET_SECRET: z.string().min(32).optional(),
  },
  client: {},
  experimental__runtimeEnv: {},
  // Treat `KEY=` (as copied from .env.example) as missing.
  emptyStringAsUndefined: true,
});
