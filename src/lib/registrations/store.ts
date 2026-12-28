import "server-only";

import { randomInt } from "node:crypto";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/env";
import type { RegistrationFields } from "@/lib/registrations/registration";

// Event registrations and their live Google Sheet (28 Dec 2026).
// - Every registration is first saved on the server: data/event-registrations.log (or DATA_DIR),
//   which survives deploys and can't be reached from the web. The file is only ever added to, one
//   JSON line at a time, so nothing in it can be overwritten or lost.
// - It is then sent to the Google Sheet, through the small script inside that sheet
//   (scripts/event-registrations.gs), which adds a row and answers { ok: true }; only then is it
//   marked as sent (a "sent" line).
// - If Google can't be reached, or the sheet isn't connected yet, the registration waits in the
//   file and is sent again: after 30 seconds, then at growing gaps up to 10 minutes, with the next
//   registration, and when the server starts (src/instrumentation.ts). The script skips
//   registration numbers it already has, so sending twice never gives two rows.

export type Registration = RegistrationFields & {
  /** The registration number shown to the visitor, e.g. "DN-7K4PX". */
  ref: string;
  /** The event page's address, e.g. "dar-e-nijaat-abdullah-mall". */
  event: string;
  time: string;
  /** Where the visitor came from, e.g. "Facebook / Instagram ad". */
  source: string;
  /** Made by the visitor's browser once per form, so a repeated submit isn't a second registration. */
  key: string;
};

type Entered = { time: string; by: string };

type Line =
  | ({ type: "registration" } & Registration)
  | { type: "sent"; refs: string[]; time: string }
  /** The confirmation email went out (confirmation-email.ts). */
  | { type: "emailed"; ref: string; time: string }
  // Made in the dashboard: the family came in (or that was a mistake), or the lead was deleted. A
  // deleted lead is only hidden: its line stays in the file.
  | ({ type: "entered" | "not-entered" | "deleted"; ref: string } & Entered);

const file = path.join(env.DATA_DIR ?? path.join(process.cwd(), "data"), "event-registrations.log");

async function write(line: Line) {
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, `${JSON.stringify(line)}\n`, "utf8");
}

async function load() {
  const registrations = new Map<string, Registration>();
  const sent = new Set<string>();
  const entered = new Map<string, Entered>();
  const deleted = new Set<string>();
  const emailed = new Map<string, string>();
  let content = "";
  try {
    content = await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  for (const row of content.split("\n")) {
    if (!row) continue;
    try {
      const line = JSON.parse(row) as Line;
      if (line.type === "sent") line.refs.forEach((ref) => sent.add(ref));
      else if (line.type === "registration") registrations.set(line.ref, { ...line, city: line.city ?? "" });
      else if (line.type === "deleted") deleted.add(line.ref);
      else if (line.type === "emailed") emailed.set(line.ref, line.time);
      else if (line.type === "not-entered") entered.delete(line.ref);
      // Marked twice: the first time counts.
      else if (!entered.has(line.ref)) entered.set(line.ref, { time: line.time, by: line.by });
    } catch {
      // A line cut short by a crash: skip it, keep the rest.
    }
  }
  return { registrations, sent, entered, deleted, emailed };
}

// No 0/O, 1/I/L: the number is read out at the door.
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newRef = (prefix: string) => `${prefix}-${Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`;

// Confirmation emails to one address in a day, so the form can't be used to flood someone's inbox.
const EMAILS_A_DAY = 3;
const DAY = 24 * 60 * 60 * 1000;

/** Saves a registration and returns it (the saved one when this form was already sent), and whether
 *  to email a confirmation: once per registration, and at most three a day to one address. */
export async function register(prefix: string, details: Omit<Registration, "ref" | "time">) {
  const { registrations } = await load();
  const saved = [...registrations.values()];
  const same = saved.find(({ key }) => key === details.key);
  if (same) return { registration: same, confirm: false };
  let ref = newRef(prefix);
  while (registrations.has(ref)) ref = newRef(prefix);
  const registration: Registration = { ...details, ref, time: new Date().toISOString() };
  await write({ type: "registration", ...registration });
  const address = details.email.toLowerCase();
  const today = saved.filter(({ email, time }) => email.toLowerCase() === address && Date.now() - Date.parse(time) < DAY).length;
  return { registration, confirm: Boolean(address) && today < EMAILS_A_DAY };
}

/** Notes that a registration's confirmation email went out. */
export const noteEmailed = (ref: string) => write({ type: "emailed", ref, time: new Date().toISOString() });

/** Every registration, newest first, for the dashboard (/admin/event-leads): whether it is in the
 *  Google Sheet yet, when its confirmation email went out, and when the family came in. Deleted ones
 *  are left out. */
export async function listRegistrations() {
  const { registrations, sent, entered, deleted, emailed } = await load();
  return [...registrations.values()]
    .filter(({ ref }) => !deleted.has(ref))
    .reverse()
    .map((registration) => ({ ...registration, inSheet: sent.has(registration.ref), emailedAt: emailed.get(registration.ref) ?? null, entered: entered.get(registration.ref) ?? null }));
}

/** Notes what an admin did with a registration: the family came in, that was a mistake, or it is
 *  deleted. An unknown number changes nothing. */
export async function noteRegistration(type: "entered" | "not-entered" | "deleted", ref: string, by: string) {
  const { registrations } = await load();
  if (registrations.has(ref)) await write({ type, ref, by, time: new Date().toISOString() });
}

// --- The Google Sheet --------------------------------------------------------------------------

/** Whether the sheet's address and secret are set on this server. */
export const sheetConnected = Boolean(env.EVENT_SHEET_URL && env.EVENT_SHEET_SECRET);

const BATCH = 100;
const RETRY_AFTER = [30, 60, 120, 300, 600].map((seconds) => seconds * 1000);

async function sendRows(url: string, secret: string, rows: Registration[]) {
  // Google answers a POST with a redirect to the script's reply, which fetch follows.
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret,
      rows: rows.map(({ ref, time, name, phone, email, people, source, city }) => ({ ref, time, name, phone, email, people, source, city })),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });
  const reply = await response.text();
  let result: { ok?: boolean; error?: string } = {};
  try {
    result = JSON.parse(reply);
  } catch {
    // Google's own error pages (wrong address, sign-in needed) are HTML.
    throw new Error(`the sheet's script answered ${response.status} with a web page, not its reply: check EVENT_SHEET_URL and that the web app's access is "Anyone"`);
  }
  if (!result.ok) throw new Error(`the sheet's script refused: ${result.error ?? "no reason given"}`);
}

async function sendWaiting(url: string, secret: string) {
  const { registrations, sent, deleted } = await load();
  const waiting = [...registrations.values()].filter(({ ref }) => !sent.has(ref) && !deleted.has(ref));
  for (let i = 0; i < waiting.length; i += BATCH) {
    const rows = waiting.slice(i, i + BATCH);
    await sendRows(url, secret, rows);
    await write({ type: "sent", refs: rows.map(({ ref }) => ref), time: new Date().toISOString() });
  }
}

let running: Promise<void> | null = null;
let again = false;
let failures = 0;
let retry: ReturnType<typeof setTimeout> | undefined;

/** Sends every registration that isn't in the sheet yet. One run at a time; never throws. */
export function syncSheet(): Promise<void> {
  const { EVENT_SHEET_URL: url, EVENT_SHEET_SECRET: secret } = env;
  if (!url || !secret) return Promise.resolve();
  if (running) {
    // One more round after this one, for a registration that came in meanwhile.
    again = true;
    return running;
  }
  clearTimeout(retry);
  running = (async () => {
    try {
      do {
        again = false;
        await sendWaiting(url, secret);
      } while (again);
      failures = 0;
    } catch (error) {
      const wait = RETRY_AFTER[Math.min(failures++, RETRY_AFTER.length - 1)];
      console.error(`Event registrations: not in the Google Sheet yet (saved in ${file}); trying again in ${wait / 1000} s.`, error);
      retry = setTimeout(() => void syncSheet(), wait);
      // Don't keep a stopping server alive for it.
      retry.unref();
    } finally {
      running = null;
    }
  })();
  return running;
}
