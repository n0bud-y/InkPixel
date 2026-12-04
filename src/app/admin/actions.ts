"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { env } from "@/env";
import { hashPassword, verifyPassword } from "@/lib/admin/password";
import { endSession, requireAdmin, safeReturnPath, startSession } from "@/lib/admin/session";
import { read, update, type Admin } from "@/lib/admin/store";

// The admin dashboard's server functions. Every one except login checks the admin first.

export type FormState = { error?: string; ok?: string } | null;

const field = (data: FormData, name: string) => String(data.get(name) ?? "").trim();
const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());

// Failed logins per email in the last 15 minutes (in memory; resets on restart).
const failures = new Map<string, number[]>();
const WINDOW = 15 * 60 * 1000;

export async function login(_: FormState, data: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(field(data, "email"));
  const password = String(data.get("password") ?? "");
  if (!email.success || !password) return { error: "Enter your email and password." };

  const now = Date.now();
  const recent = (failures.get(email.data) ?? []).filter((time) => now - time < WINDOW);
  if (recent.length >= 5) return { error: "Too many attempts. Try again in 15 minutes." };

  const { admins } = await read();
  let admin: Admin | undefined = admins.find((item) => item.email === email.data);
  if (admin && !(await verifyPassword(password, admin.passwordHash))) admin = undefined;

  // The first admin: from ADMIN_EMAIL and ADMIN_PASSWORD, while there are no admins yet.
  if (!admin && admins.length === 0 && env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    if (email.data === env.ADMIN_EMAIL.toLowerCase() && password === env.ADMIN_PASSWORD) {
      const passwordHash = await hashPassword(password);
      admin = await update((store) => {
        const existing = store.admins.find((item) => item.email === email.data);
        if (existing) return existing;
        const created: Admin = {
          id: randomUUID(),
          name: "Admin",
          email: email.data,
          passwordHash,
          createdAt: new Date().toISOString(),
          createdBy: null,
        };
        store.admins.push(created);
        return created;
      });
    }
  }

  if (!admin) {
    failures.set(email.data, [...recent, now]);
    return { error: "Wrong email or password." };
  }
  failures.delete(email.data);
  await startSession(admin.id);
  redirect(safeReturnPath(field(data, "next")) ?? "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// Form links -------------------------------------------------------------------------------------

export async function createLink(_: FormState, data: FormData): Promise<FormState & { token?: string }> {
  const admin = await requireAdmin();
  const label = field(data, "label").slice(0, 120);
  if (!label) return { error: "Enter who the link is for (a name or a note)." };
  const token = randomBytes(16).toString("base64url");
  await update((store) => {
    store.links.unshift({
      id: randomUUID(),
      token,
      label,
      status: "pending",
      createdAt: new Date().toISOString(),
      createdBy: admin.id,
      submittedAt: null,
      leadId: null,
    });
  });
  revalidatePath("/admin", "layout");
  return { ok: "Link created.", token };
}

export async function cancelLink(data: FormData) {
  await requireAdmin();
  const id = field(data, "id");
  await update((store) => {
    const link = store.links.find((item) => item.id === id);
    if (link?.status === "pending") link.status = "cancelled";
  });
  revalidatePath("/admin", "layout");
}

export async function deleteLink(data: FormData) {
  await requireAdmin();
  const id = field(data, "id");
  await update((store) => {
    // Only links without a lead: a submitted link stays, so its client still sees "already submitted".
    store.links = store.links.filter((item) => item.id !== id || item.status === "submitted");
  });
  revalidatePath("/admin", "layout");
}

// Leads ------------------------------------------------------------------------------------------

export async function deleteLead(data: FormData) {
  await requireAdmin();
  const id = field(data, "id");
  await update((store) => {
    store.leads = store.leads.filter((lead) => lead.id !== id);
  });
  revalidatePath("/admin", "layout");
  redirect("/admin/leads");
}

/** Marks a lead as entered at the show (scanned at the gate), with who and when. Marking an
 *  entered lead again changes nothing, so the first time is kept. */
export async function markEntered(data: FormData) {
  const admin = await requireAdmin();
  const id = field(data, "id");
  await update((store) => {
    const lead = store.leads.find((item) => item.id === id);
    if (lead && !lead.enteredAt) {
      lead.enteredAt = new Date().toISOString();
      lead.enteredBy = admin.name;
    }
  });
  revalidatePath("/admin", "layout");
}

/** Undoes "entered" (marked by mistake). */
export async function undoEntered(data: FormData) {
  await requireAdmin();
  const id = field(data, "id");
  await update((store) => {
    const lead = store.leads.find((item) => item.id === id);
    if (lead) {
      lead.enteredAt = null;
      lead.enteredBy = null;
    }
  });
  revalidatePath("/admin", "layout");
}

// Admins -----------------------------------------------------------------------------------------

export async function addAdmin(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const name = field(data, "name").slice(0, 80);
  const email = emailSchema.safeParse(field(data, "email"));
  const password = String(data.get("password") ?? "");
  if (!name) return { error: "Enter their name." };
  if (!email.success) return { error: "Enter a valid email." };
  if (password.length < 8) return { error: "The password needs at least 8 characters." };
  const passwordHash = await hashPassword(password);
  const added = await update((store) => {
    if (store.admins.some((item) => item.email === email.data)) return false;
    store.admins.push({
      id: randomUUID(),
      name,
      email: email.data,
      passwordHash,
      createdAt: new Date().toISOString(),
      createdBy: admin.id,
    });
    return true;
  });
  if (!added) return { error: "There is already an admin with this email." };
  revalidatePath("/admin/admins");
  return { ok: `${name} can now sign in with ${email.data}.` };
}

export async function removeAdmin(data: FormData) {
  const admin = await requireAdmin();
  const id = field(data, "id");
  if (id === admin.id) return;
  await update((store) => {
    if (store.admins.length > 1) store.admins = store.admins.filter((item) => item.id !== id);
  });
  revalidatePath("/admin/admins");
}

export async function changePassword(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const current = String(data.get("current") ?? "");
  const next = String(data.get("next") ?? "");
  if (!(await verifyPassword(current, admin.passwordHash))) return { error: "Your current password is wrong." };
  if (next.length < 8) return { error: "The new password needs at least 8 characters." };
  if (next !== String(data.get("confirm") ?? "")) return { error: "The new passwords don't match." };
  const passwordHash = await hashPassword(next);
  await update((store) => {
    const found = store.admins.find((item) => item.id === admin.id);
    if (found) found.passwordHash = passwordHash;
  });
  return { ok: "Password changed." };
}
