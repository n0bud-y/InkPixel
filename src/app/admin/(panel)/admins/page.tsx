import type { Metadata } from "next";
import { removeAdmin } from "@/app/admin/actions";
import { AddAdminForm, ChangePasswordForm, ConfirmButton } from "@/components/admin/client";
import { Card, PageHeader, formatDate } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/session";
import { read } from "@/lib/admin/store";

export const metadata: Metadata = { title: "Admins" };

export default async function AdminsPage() {
  const me = await requireAdmin();
  const { admins } = await read();
  const nameOf = (id: string | null) => (id ? (admins.find((admin) => admin.id === id)?.name ?? "a removed admin") : null);

  return (
    <>
      <PageHeader eyebrow="Admins" title="Who can use the dashboard" text="Every admin can generate links, see leads, and add or remove admins." />

      <Card title={`Admins (${admins.length})`}>
        <ul className="divide-y divide-primary/[0.07]">
          {admins.map((admin) => (
            <li key={admin.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-brand-gradient-reverse font-display text-[15px] font-semibold text-white uppercase">
                  {admin.name.slice(0, 1)}
                </span>
                <div>
                  <p className="font-semibold">
                    {admin.name}
                    {admin.id === me.id && <span className="ml-2 rounded-full bg-primary/[0.06] px-2 py-0.5 text-[11px] font-medium text-primary/60">You</span>}
                  </p>
                  <p className="text-[13px] text-primary/55">
                    {admin.email} · added {formatDate(admin.createdAt)}
                    {nameOf(admin.createdBy) && ` by ${nameOf(admin.createdBy)}`}
                  </p>
                </div>
              </div>
              {admin.id !== me.id && admins.length > 1 && (
                <form action={removeAdmin}>
                  <input type="hidden" name="id" value={admin.id} />
                  <ConfirmButton message={`Remove ${admin.name}? They won't be able to sign in.`} className="text-[13px] font-medium text-primary/60 hover:text-crimson">
                    Remove
                  </ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Add an admin" className="mt-6">
        <AddAdminForm />
        <p className="mt-3 text-[13px] text-primary/50">Share the email and password with them; they can change the password after signing in.</p>
      </Card>

      <Card title="Change your password" className="mt-6">
        <ChangePasswordForm />
      </Card>
    </>
  );
}
