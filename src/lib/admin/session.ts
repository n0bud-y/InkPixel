import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/env";
import { read, type Admin } from "@/lib/admin/store";

// The admins' login: a signed cookie holding the admin's id and when it expires (7 days). Every
// dashboard page and server function calls requireAdmin(), which also checks the admin still
// exists, so removing an admin signs them out at once.

const COOKIE = "ips_admin";
const MAX_AGE = 7 * 24 * 60 * 60;

if (!env.ADMIN_SESSION_SECRET) {
  console.warn("ADMIN_SESSION_SECRET is not set: admins are signed out whenever the server restarts.");
}
const secret = env.ADMIN_SESSION_SECRET ?? randomBytes(32).toString("base64url");

const sign = (value: string) => createHmac("sha256", secret).update(value).digest("base64url");

export async function startSession(adminId: string) {
  const payload = Buffer.from(JSON.stringify({ id: adminId, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in admin, or null. */
export async function currentAdmin(): Promise<Admin | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const { id, exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { id: string; exp: number };
    if (typeof exp !== "number" || exp < Date.now()) return null;
    const { admins } = await read();
    return admins.find((admin) => admin.id === id) ?? null;
  } catch {
    return null;
  }
}

/** A dashboard path to go back to after signing in, or null for anything else (no other sites). */
export function safeReturnPath(value: unknown): string | null {
  return typeof value === "string" && /^\/admin\/[A-Za-z0-9\-_/%]*$/.test(value) && !value.startsWith("/admin/login") ? value : null;
}

/** The signed-in admin; anyone else is sent to the login page (and, with `returnTo`, back to
 *  that dashboard page once signed in, e.g. a lead opened from its QR code). */
export async function requireAdmin(returnTo?: string) {
  const admin = await currentAdmin();
  if (!admin) {
    const next = safeReturnPath(returnTo);
    redirect(next ? `/admin/login?next=${encodeURIComponent(next)}` : "/admin/login");
  }
  return admin;
}
