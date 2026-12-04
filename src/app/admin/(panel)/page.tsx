import type { Metadata } from "next";
import Link from "next/link";
import { LinkGenerator } from "@/components/admin/client";
import { Card, Empty, PageHeader, formatDate, tableClass } from "@/components/admin/ui";
import { classLabel } from "@/lib/admin/entry-schema";
import { requireAdmin } from "@/lib/admin/session";
import { formatPassNo, read } from "@/lib/admin/store";

export const metadata: Metadata = { title: "Overview" };

/** Within the last 7 days (the page is rendered fresh on every visit). */
const isRecent = (iso: string) => Date.now() - Date.parse(iso) < 7 * 24 * 60 * 60 * 1000;

export default async function OverviewPage() {
  const admin = await requireAdmin();
  const { links, leads } = await read();
  const stats = [
    { label: "Links generated", value: links.length },
    { label: "Waiting for the client", value: links.filter((link) => link.status === "pending").length },
    { label: "Leads (forms submitted)", value: leads.length },
    { label: "Last 7 days", value: leads.filter((lead) => isRecent(lead.createdAt)).length },
    { label: "Entered at the show", value: leads.filter((lead) => lead.enteredAt).length },
  ];

  return (
    <>
      <PageHeader eyebrow="Overview" title={`Welcome, ${admin.name}`} text="All Breed International CACIB Dog Show – Karachi 2026 entry forms." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-5">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`rounded-3xl p-5 sm:p-6 ${index === 2 ? "bg-brand-gradient text-white shadow-[0_20px_40px_-22px_rgb(201_29_76_/_0.9)]" : "bg-white ring-1 ring-primary/[0.06]"}`}
          >
            <p className={`text-[13px] ${index === 2 ? "text-white/80" : "text-primary/55"}`}>{stat.label}</p>
            <p className="mt-2 font-display text-[2.25rem] leading-none font-semibold">{stat.value}</p>
          </div>
        ))}
      </div>

      <Card title="Generate a form link" className="mt-6">
        <LinkGenerator />
      </Card>

      <Card className="mt-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-[1.15rem] font-semibold">Latest leads</h2>
          <Link href="/admin/leads" className="text-[14px] font-medium text-crimson hover:underline">
            All leads →
          </Link>
        </div>
        {leads.length === 0 ? (
          <Empty>No forms submitted yet. Generate a link and send it to your client.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>Pass no.</th>
                  <th>Owner</th>
                  <th>Dog</th>
                  <th>Class</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {leads.slice(0, 6).map((lead) => (
                  <tr key={lead.id}>
                    <td><span className="font-mono text-[13px] font-semibold text-crimson">#{formatPassNo(lead.passNo)}</span></td>
                    <td>
                      <Link href={`/admin/leads/${lead.id}`} className="font-semibold hover:text-crimson">
                        {lead.entry.candidate.ownerName}
                      </Link>
                      <span className="block text-[12px] text-primary/55">{lead.entry.candidate.ownerMobile}</span>
                    </td>
                    <td>
                      {lead.entry.dog.dogName}
                      <span className="block text-[12px] text-primary/55">{lead.entry.dog.breed}</span>
                    </td>
                    <td className="text-primary/70">{classLabel(lead.entry.dog.showClass)}</td>
                    <td className="whitespace-nowrap text-primary/60">{formatDate(lead.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
