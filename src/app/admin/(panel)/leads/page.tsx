import type { Metadata } from "next";
import Link from "next/link";
import { Card, Empty, PageHeader, formatDate, tableClass } from "@/components/admin/ui";
import { classLabel } from "@/lib/admin/entry-schema";
import { requireAdmin } from "@/lib/admin/session";
import { formatPassNo, read } from "@/lib/admin/store";

export const metadata: Metadata = { title: "Leads" };

export default async function LeadsPage(props: PageProps<"/admin/leads">) {
  await requireAdmin();
  const { q } = await props.searchParams;
  const query = (typeof q === "string" ? q : "").trim().toLowerCase();
  const { leads, links } = await read();
  const shown = query
    ? leads.filter(({ passNo, entry: { candidate, dog } }) =>
        [formatPassNo(passNo), candidate.ownerName, candidate.ownerMobile, candidate.email, candidate.handlerName, dog.dogName, dog.breed, dog.microchip, dog.pk]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
    : leads;
  const labelOf = (linkId: string) => links.find((link) => link.id === linkId)?.label ?? "—";

  return (
    <>
      <PageHeader
        eyebrow="Leads"
        title="Submitted entry forms"
        text="Every form a client submits from their link."
        action={
          leads.length > 0 && (
            <a href="leads/export" download className="inline-flex h-10 items-center rounded-full border border-primary/15 bg-white px-5 text-[14px] font-medium text-primary/80 transition hover:border-primary/35">
              ↓ Download CSV
            </a>
          )
        }
      />

      <Card>
        <form className="mb-5 flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search pass no., owner, mobile, dog, breed…"
            className="h-11 w-full max-w-md rounded-full border border-primary/15 bg-white px-5 text-[14px] outline-none focus:border-crimson/60 focus:ring-4 focus:ring-crimson/10"
          />
          <button type="submit" className="h-11 rounded-full bg-primary px-5 text-[14px] font-medium text-light">
            Search
          </button>
        </form>

        {shown.length === 0 ? (
          <Empty>{query ? "No leads match your search." : "No forms submitted yet."}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className={`${tableClass} min-w-[60rem]`}>
              <thead>
                <tr>
                  <th>Pass no.</th>
                  <th>Owner</th>
                  <th>Dog</th>
                  <th>Gender / DOB</th>
                  <th>Class</th>
                  <th>Link</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(({ id, passNo, linkId, createdAt, enteredAt, entry: { candidate, dog } }) => (
                  <tr key={id}>
                    <td>
                      <span className="font-mono text-[13px] font-semibold text-crimson">#{formatPassNo(passNo)}</span>
                    </td>
                    <td>
                      <Link href={`/admin/leads/${id}`} className="font-semibold hover:text-crimson">
                        {candidate.ownerName}
                      </Link>
                      <span className="block text-[12px] text-primary/55">{candidate.ownerMobile}</span>
                    </td>
                    <td>
                      <Link href={`/admin/leads/${id}`} className="hover:text-crimson">
                        {dog.dogName}
                      </Link>
                      <span className="block text-[12px] text-primary/55">{dog.breed}</span>
                    </td>
                    <td className="text-primary/70 capitalize">
                      {dog.gender}
                      <span className="block text-[12px] text-primary/55">{dog.dob}</span>
                    </td>
                    <td className="text-primary/70">{classLabel(dog.showClass)}</td>
                    <td className="max-w-[12rem] truncate text-primary/60">{labelOf(linkId)}</td>
                    <td>
                      <EnteredBadge enteredAt={enteredAt} />
                    </td>
                    <td className="whitespace-nowrap text-primary/60">{formatDate(createdAt)}</td>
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

/** Whether the exhibitor has been marked as entered at the show (on the lead page). */
function EnteredBadge({ enteredAt }: { enteredAt?: string | null }) {
  return enteredAt ? (
    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-emerald-700 ring-1 ring-emerald-500/25" title={formatDate(enteredAt)}>
      ✓ Entered
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-primary/[0.05] px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-primary/50 ring-1 ring-primary/15">Not yet</span>
  );
}
