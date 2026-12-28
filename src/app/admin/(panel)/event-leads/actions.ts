"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { noteRegistration } from "@/lib/registrations/store";

// The Event leads pages' server functions; each checks the admin first.

const refOf = (data: FormData) => String(data.get("ref") ?? "").trim();

/** The family arrived at the event: noted with the time and the admin. */
export async function markFamilyEntered(data: FormData) {
  const admin = await requireAdmin();
  await noteRegistration("entered", refOf(data), admin.name);
  revalidatePath("/admin", "layout");
}

/** Undoes "entered" (marked by mistake). */
export async function undoFamilyEntered(data: FormData) {
  const admin = await requireAdmin();
  await noteRegistration("not-entered", refOf(data), admin.name);
  revalidatePath("/admin", "layout");
}

export async function deleteEventLead(data: FormData) {
  const admin = await requireAdmin();
  await noteRegistration("deleted", refOf(data), admin.name);
  revalidatePath("/admin", "layout");
  redirect("/admin/event-leads");
}
