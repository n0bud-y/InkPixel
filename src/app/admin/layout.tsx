import type { Metadata } from "next";

// The admin dashboard (30 Nov 2026): dog-show entry form links and the leads they bring in, and
// the admins. Never indexed; every page reads fresh data.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-svh bg-light text-primary">{children}</div>;
}
