import type { ReactNode } from "react";
import Image from "next/image";
import logo from "@/assets/images/logo.png";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/client";
import { requireAdmin } from "@/lib/admin/session";
import { read } from "@/lib/admin/store";
import { listRegistrations } from "@/lib/registrations/store";

// The signed-in dashboard: a navy sidebar (a top bar on phones) and the page on cream.
export default async function PanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const [{ links, leads }, registrations] = await Promise.all([read(), listRegistrations()]);
  const pending = links.filter((link) => link.status === "pending").length;

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 z-20 flex flex-col gap-4 bg-primary px-4 py-4 text-light print:hidden lg:h-svh lg:gap-8 lg:px-5 lg:py-7">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Image src={logo} alt="Ink Pixel Studios" className="h-8 w-auto" priority />
          <p className="font-mono text-[10px] tracking-[0.18em] text-coral uppercase lg:mt-3">Admin dashboard</p>
        </div>
        <AdminNav
          items={[
            { href: "/admin", label: "Overview" },
            { href: "/admin/links", label: "Form links", count: pending },
            { href: "/admin/leads", label: "Leads", count: leads.length },
            { href: "/admin/event-leads", label: "Event leads", count: registrations.length },
            { href: "/admin/qr", label: "QR codes" },
            { href: "/admin/admins", label: "Admins" },
          ]}
        />
        <div className="hidden border-t border-white/10 pt-5 lg:mt-auto lg:block">
          <p className="truncate text-[14px] font-semibold">{admin.name}</p>
          <p className="truncate text-[12px] text-light/55">{admin.email}</p>
          <form action={logout} className="mt-3">
            <button type="submit" className="text-[13px] font-medium text-coral hover:text-light">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-7 sm:px-8 lg:px-10 lg:py-10">
        {children}
        <form action={logout} className="mt-10 text-center lg:hidden print:hidden">
          <button type="submit" className="text-[13px] font-medium text-crimson">
            Sign out ({admin.email})
          </button>
        </form>
      </main>
    </div>
  );
}
