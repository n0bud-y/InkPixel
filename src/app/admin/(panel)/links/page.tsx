import type { Metadata } from "next";
import Link from "next/link";
import { cancelLink, deleteLink } from "@/app/admin/actions";
import { ConfirmButton, EntryLink, LinkGenerator } from "@/components/admin/client";
import { LinkQrButton } from "@/components/admin/QrCode";
import { Card, Empty, PageHeader, StatusBadge, formatDate, tableClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/session";
import { read } from "@/lib/admin/store";

export const metadata: Metadata = { title: "Form links" };

// Each link opens the entry form once: after the client submits, it shows "already submitted".
export default async function LinksPage() {
  await requireAdmin();
  const { links, admins } = await read();
  const nameOf = (id: string) => admins.find((admin) => admin.id === id)?.name ?? "—";

  return (
    <>
      <PageHeader
        eyebrow="Form links"
        title="Entry form links"
        text="Generate a link, copy it, and send it to your client (WhatsApp, SMS, email). Each link can be submitted once."
      />

      <Card title="Generate a new link">
        <LinkGenerator />
      </Card>

      <Card title={`All links (${links.length})`} className="mt-6">
        {links.length === 0 ? (
          <Empty>No links yet.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className={`${tableClass} min-w-[56rem]`}>
              <thead>
                <tr>
                  <th>For</th>
                  <th>Link</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link) => (
                  <tr key={link.id} className={link.status === "cancelled" ? "opacity-60" : undefined}>
                    <td className="max-w-[14rem]">
                      <span className="block truncate font-semibold">{link.label}</span>
                      <span className="block text-[12px] text-primary/50">by {nameOf(link.createdBy)}</span>
                    </td>
                    <td className="max-w-[26rem]">
                      {link.status === "pending" ? (
                        <div className="flex items-center gap-2">
                          <EntryLink token={link.token} compact />
                          <LinkQrButton token={link.token} label={link.label} />
                        </div>
                      ) : (
                        <span className="text-[13px] text-primary/45">—</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={link.status} />
                      {link.submittedAt && <span className="mt-1 block text-[11px] text-primary/50">{formatDate(link.submittedAt)}</span>}
                    </td>
                    <td className="whitespace-nowrap text-primary/60">{formatDate(link.createdAt)}</td>
                    <td className="text-right whitespace-nowrap">
                      {link.status === "submitted" && link.leadId && (
                        <Link href={`/admin/leads/${link.leadId}`} className="text-[13px] font-semibold text-crimson hover:underline">
                          View lead →
                        </Link>
                      )}
                      {link.status === "pending" && (
                        <form action={cancelLink} className="inline">
                          <input type="hidden" name="id" value={link.id} />
                          <ConfirmButton message="Cancel this link? The client won't be able to open the form." className="text-[13px] font-medium text-primary/60 hover:text-crimson">
                            Cancel
                          </ConfirmButton>
                        </form>
                      )}
                      {link.status === "cancelled" && (
                        <form action={deleteLink} className="inline">
                          <input type="hidden" name="id" value={link.id} />
                          <ConfirmButton message="Delete this link from the list?" className="text-[13px] font-medium text-primary/60 hover:text-crimson">
                            Delete
                          </ConfirmButton>
                        </form>
                      )}
                    </td>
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
