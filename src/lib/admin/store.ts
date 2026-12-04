import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/env";
import type { DogShowEntry } from "@/lib/admin/entry-schema";

// The admin dashboard's data (30 Nov 2026): admins, the entry-form links made for clients, and the
// leads (submitted forms). The site has no database, so it is one JSON file on the server:
// data/admin.json in the app's folder (or DATA_DIR). Not reachable from the web.
// - Every change goes through `update`, one at a time (a queue in this process), and the file is
//   written to a temporary file first and then renamed over the old one, so it is never half-written.
// - On cPanel the app runs from live/, which each deploy replaces; scripts/deploy-cpanel.sh links
//   live/data to the application root's data/ so the file survives deploys.

export type Admin = {
  id: string;
  name: string;
  email: string;
  /** scrypt (src/lib/admin/password.ts). */
  passwordHash: string;
  createdAt: string;
  /** The admin who added this one; null for the first admin. */
  createdBy: string | null;
};

export type FormLink = {
  id: string;
  /** The secret part of the link: /entry/<token>. */
  token: string;
  /** Who the link is for (the client's name or a note), for the dashboard only. */
  label: string;
  status: "pending" | "submitted" | "cancelled";
  createdAt: string;
  createdBy: string;
  submittedAt: string | null;
  leadId: string | null;
};

export type Lead = {
  id: string;
  /** The entry's pass number: 101, 102, 103… in the order leads came in, never reused (shown as 0101). */
  passNo: number;
  linkId: string;
  createdAt: string;
  entry: DogShowEntry;
  ip: string;
  /** When staff marked the entrant as entered at the show (4 Dec 2026); null/missing = not yet. */
  enteredAt?: string | null;
  /** The admin who marked it. */
  enteredBy?: string | null;
};

type Data = {
  admins: Admin[];
  links: FormLink[];
  leads: Lead[];
  /** The next lead's pass number: kept here, so deleting a lead never frees its number. */
  nextPassNo: number;
};

/** The first pass number (4 Dec 2026): passes run 0101, 0102, … */
const FIRST_PASS_NO = 101;

const empty = (): Data => ({ admins: [], links: [], leads: [], nextPassNo: FIRST_PASS_NO });

/** A pass number as shown: 0101, 0102, … (more digits past 9999). */
export const formatPassNo = (passNo: number) => String(passNo).padStart(4, "0");

// Leads saved before pass numbers (30 Nov 2026) get theirs in the order they came in. Leads
// numbered before passes started at 0101 (4 Dec 2026) move up by 100 (0001 → 0101); once moved,
// every number is 101 or more, so this happens only once.
function withPassNumbers(data: Data): Data {
  for (const lead of data.leads) {
    if (lead.passNo && lead.passNo < FIRST_PASS_NO) lead.passNo += FIRST_PASS_NO - 1;
  }
  let next = Math.max(data.nextPassNo || FIRST_PASS_NO, FIRST_PASS_NO, ...data.leads.map((lead) => (lead.passNo ?? 0) + 1));
  const missing = data.leads.filter((lead) => !lead.passNo).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const lead of missing) lead.passNo = next++;
  data.nextPassNo = next;
  return data;
}

const file = path.join(env.DATA_DIR ?? path.join(process.cwd(), "data"), "admin.json");

async function load(): Promise<Data> {
  try {
    const data = JSON.parse(await readFile(file, "utf8")) as Partial<Data>;
    return withPassNumbers({ admins: data.admins ?? [], links: data.links ?? [], leads: data.leads ?? [], nextPassNo: data.nextPassNo ?? FIRST_PASS_NO });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return empty();
    throw error;
  }
}

async function save(data: Data) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(data, null, 2), "utf8");
  await rename(temporary, file);
}

/** The data as it is now (read-only: change it with `update`). */
export const read = load;

let queue: Promise<unknown> = Promise.resolve();

/** Reads the data, lets `change` edit it, and saves it, one change at a time. Returns what
 *  `change` returns. */
export function update<T>(change: (data: Data) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const data = await load();
    const result = await change(data);
    await save(data);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}
