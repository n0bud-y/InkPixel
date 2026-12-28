import { after } from "next/server";
import { darENijaat } from "@/content/dar-e-nijaat";
import { sendConfirmation } from "@/lib/registrations/confirmation-email";
import { checkRegistration } from "@/lib/registrations/registration";
import { register, syncSheet } from "@/lib/registrations/store";

// POST /api/registrations: the registration form on /events/dar-e-nijaat-abdullah-mall (28 Dec 2026). Checks
// the fields again, saves the registration on the server, answers with its number, and then sends
// it to the Google Sheet (src/lib/registrations/store.ts) and emails the family a confirmation when
// they gave an email (confirmation-email.ts), so neither ever keeps the visitor waiting.
// A route, not a server function like the site's other forms: a server function's address changes
// with a deploy, so a page opened (or cached by Cloudflare) before one could no longer submit,
// which would lose leads while ads are running. This address never changes.

// Per visitor (IP address) in 10 minutes, in this server's memory. Generous: Pakistan's mobile
// networks put many phones behind one address.
const WINDOW = 10 * 60 * 1000;
const LIMIT = 30;
const recent = new Map<string, number[]>();

function tooMany(visitor: string) {
  const now = Date.now();
  const times = (recent.get(visitor) ?? []).filter((time) => now - time < WINDOW);
  if (times.length >= LIMIT) return true;
  recent.set(visitor, [...times, now]);
  if (recent.size > 5000) for (const [key, list] of recent) if (list.every((time) => now - time >= WINDOW)) recent.delete(key);
  return false;
}

const refuse = (reason: "invalid" | "busy" | "closed" | "unavailable", status: number) => Response.json({ ok: false, reason }, { status });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    const parsed: unknown = raw.length <= 4000 ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object") return refuse("invalid", 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return refuse("invalid", 400);
  }

  // The hidden "website" field, which only bots fill in: they get a number, nothing is saved.
  if (body.website) return Response.json({ ok: true, ref: `${darENijaat.refPrefix}-00000` });

  if (Date.now() >= Date.parse(darENijaat.event.start)) return refuse("closed", 410);

  // Cloudflare's header first: behind it, the last X-Forwarded-For entry can be Cloudflare's own
  // address, shared by many visitors.
  const visitor =
    request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || request.headers.get("x-real-ip");
  if (visitor && tooMany(visitor)) return refuse("busy", 429);

  const checked = checkRegistration(body);
  const key = typeof body.key === "string" ? body.key.slice(0, 64) : "";
  if (!checked.ok || key.length < 8) return refuse("invalid", 400);
  const source = typeof body.source === "string" ? body.source.trim().slice(0, 200) : "";

  try {
    const { registration, confirm } = await register(darENijaat.refPrefix, { ...checked.data, event: darENijaat.event.slug, source, key });
    after(() => Promise.all([syncSheet(), confirm && sendConfirmation(registration)]));
    return Response.json({ ok: true, ref: registration.ref });
  } catch (error) {
    console.error("Event registration not saved.", error);
    return refuse("unavailable", 500);
  }
}
