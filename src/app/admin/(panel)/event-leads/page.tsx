import type { Metadata } from "next";
import Link from "next/link";
import { Card, Empty, PageHeader, formatDate, tableClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/session";
import { listRegistrations, sheetConnected } from "@/lib/registrations/store";

export const metadata: Metadata = { title: "Event leads" };

/** The calendar day in Pakistan. */
const dayOf = (time: number) => new Date(time).toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
const isToday = (iso: string) => dayOf(Date.parse(iso)) === dayOf(Date.now());

// /admin/event-leads (28 Dec 2026): the registrations from the free events' pages (first:
// /events/dar-e-nijaat-abdullah-mall), read from the copy on the server, so they are here even if
// the Google Sheet is lost or was never connected.
export default async function EventLeadsPage(props: PageProps<"/admin/event-leads">) {
  await requireAdmin();
  const { q } = await props.searchParams;
  const query = (typeof q === "string" ? q : "").trim().toLowerCase();
  const all = await listRegistrations();
  const shown = query ? all.filter(({ ref, name, phone, city, email, source }) => [ref, name, phone, city, email, source].join(" ").toLowerCase().includes(query)) : all;
  const waiting = all.filter(({ inSheet }) => !inSheet).length;
  const stats = [
    { label: "Families registered", value: all.length },
    { label: "People coming", value: all.reduce((sum, { people }) => sum + people, 0) },
    { label: "Registered today", value: all.filter(({ time }) => isToday(time)).length },
    { label: "Families entered", value: all.filter(({ entered }) => entered).length },
    { label: "Waiting for the Google Sheet", value: waiting },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Event leads"
        title="Dar-e-Nijaat registrations"
        text="Every family that registers on the event page. Open a lead to see its ticket or mark the family as entered."
        action={
          all.length > 0 && (
            <a href="event-leads/export" download className="inline-flex h-10 items-center rounded-full border border-primary/15 bg-white px-5 text-[14px] font-medium text-primary/80 transition hover:border-primary/35">
              ↓ Download CSV
            </a>
          )
        }
      />

      {!sheetConnected && (
        <p className="mb-6 rounded-2xl bg-coral/10 px-5 py-4 text-[14px] leading-relaxed text-primary/80 ring-1 ring-coral/30">
          The Google Sheet isn&apos;t connected on this server yet. Leads are saved here and go to the sheet by themselves once EVENT_SHEET_URL and EVENT_SHEET_SECRET are set.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-5">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`rounded-3xl p-5 sm:p-6 ${index === 1 ? "bg-brand-gradient text-white shadow-[0_20px_40px_-22px_rgb(201_29_76_/_0.9)]" : "bg-white ring-1 ring-primary/[0.06]"}`}
          >
            <p className={`text-[13px] ${index === 1 ? "text-white/85" : "text-primary/60"}`}>{stat.label}</p>
            <p className="mt-2 font-display text-[2.25rem] leading-none font-semibold">{stat.value}</p>
          </div>
        ))}
      </div>

      <Card className="mt-6">
        <form className="mb-5 flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            aria-label="Search event leads"
            placeholder="Search number, name, mobile, city…"
            className="h-11 w-full max-w-md rounded-full border border-primary/15 bg-white px-5 text-[14px] outline-none focus:border-crimson/60 focus:ring-4 focus:ring-crimson/10"
          />
          <button type="submit" className="h-11 rounded-full bg-primary px-5 text-[14px] font-medium text-light">
            Search
          </button>
        </form>

        {shown.length === 0 ? (
          <Empty>{query ? "No leads match your search." : "No registrations yet."}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className={`${tableClass} min-w-[70rem]`}>
              <thead>
                <tr>
                  <th>Reg. no.</th>
                  <th>Name</th>
                  <th>Family members</th>
                  <th>City</th>
                  <th>Email</th>
                  <th>Came from</th>
                  <th>Google Sheet</th>
                  <th>Status</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(({ ref, name, phone, city, email, people, source, time, inSheet, entered }) => (
                  <tr key={ref}>
                    <td>
                      <Link href={`/admin/event-leads/${ref}`} className="font-mono text-[13px] font-semibold whitespace-nowrap text-crimson hover:underline">
                        {ref}
                      </Link>
                    </td>
                    <td>
                      <Link href={`/admin/event-leads/${ref}`} className="font-semibold hover:text-crimson">
                        {name}
                      </Link>
                      {phone && (
                        <a href={`tel:${phone}`} className="block text-[12px] text-primary/60 hover:text-crimson">
                          {phone}
                        </a>
                      )}
                    </td>
                    <td>{people}</td>
                    <td className="max-w-[12rem] truncate text-primary/70">{city || "—"}</td>
                    <td className="max-w-[14rem] truncate text-primary/70">{email || "—"}</td>
                    <td className="max-w-[12rem] truncate text-primary/70">{source || "—"}</td>
                    <td>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ring-1 ${
                          inSheet ? "bg-emerald-50 text-emerald-700 ring-emerald-500/25" : "bg-primary/[0.05] text-primary/60 ring-primary/15"
                        }`}
                      >
                        {inSheet ? "✓ Added" : "Waiting"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ring-1 ${
                          entered ? "bg-emerald-50 text-emerald-700 ring-emerald-500/25" : "bg-primary/[0.05] text-primary/60 ring-primary/15"
                        }`}
                      >
                        {entered ? "✓ Entered" : "Not yet"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-primary/60">{formatDate(time)}</td>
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
