"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { entrySchema, type DogShowEntry } from "@/lib/admin/entry-schema";
import { formatPassNo, update } from "@/lib/admin/store";

export type SubmitResult = { ok: true; passNo: string; leadId: string } | { ok: false; reason: "invalid" | "used" | "missing" | "unavailable" };

// The dog-show entry form's server function (src/components/entry/EntryForm.tsx): checks every
// field again, then saves the lead and marks its link as submitted, in one change, so a link
// gives at most one lead (a second try gets "used").
export async function submitEntry(token: string, input: DogShowEntry): Promise<SubmitResult> {
  const parsed = entrySchema.safeParse(input);
  if (!parsed.success || typeof token !== "string" || token.length > 64) return { ok: false, reason: "invalid" };

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() || requestHeaders.get("x-real-ip") || "";

  try {
    return await update((store): SubmitResult => {
      const link = store.links.find((item) => item.token === token);
      if (!link || link.status === "cancelled") return { ok: false, reason: "missing" };
      if (link.status === "submitted") return { ok: false, reason: "used" };
      const id = randomUUID();
      const now = new Date().toISOString();
      const passNo = store.nextPassNo++;
      store.leads.unshift({ id, passNo, linkId: link.id, createdAt: now, entry: parsed.data, ip });
      link.status = "submitted";
      link.submittedAt = now;
      link.leadId = id;
      return { ok: true, passNo: formatPassNo(passNo), leadId: id };
    });
  } catch (error) {
    console.error("Dog-show entry not saved.", error);
    return { ok: false, reason: "unavailable" };
  }
}
