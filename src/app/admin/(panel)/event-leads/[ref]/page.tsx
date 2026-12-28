import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/client";
import { Card, PageHeader, formatDate } from "@/components/admin/ui";
import { EventTicket } from "@/components/events/EventTicket";
import { requireAdmin } from "@/lib/admin/session";
import { familyMembers } from "@/lib/registrations/registration";
import { listRegistrations } from "@/lib/registrations/store";
import { deleteEventLead, markFamilyEntered, undoFamilyEntered } from "../actions";

export const metadata: Metadata = { title: "Event lead" };

// One event registration: whether the family has come in, their ticket (to download and send to
// them again), and the form's details. Laid out like the dog show's lead page.
export default async function EventLeadPage(props: PageProps<"/admin/event-leads/[ref]">) {
  const { ref } = await props.params;
  await requireAdmin(`/admin/event-leads/${encodeURIComponent(ref)}`);
  const lead = (await listRegistrations()).find((item) => item.ref === ref);
  if (!lead) notFound();
  const { name, email, phone, city, people, source, time, inSheet, emailedAt, entered } = lead;
  const details: [string, string][] = [
    ["Registration no.", ref],
    ["Name", name],
    ["Email", email],
    ["Phone", phone],
    ["City", city],
    ["Family members", String(people)],
    ["Came from", source],
    ["Registered", formatDate(time)],
    ["Google Sheet", inSheet ? "Added" : "Waiting"],
    ["Confirmation email", emailedAt ? `Sent ${formatDate(emailedAt)}` : email ? "Not sent" : "No email given"],
  ];

  return (
    <>
      <div className="mb-4">
        <Link href="/admin/event-leads" className="text-[14px] font-medium text-primary/60 hover:text-crimson">
          ← All event leads
        </Link>
      </div>
      <PageHeader
        eyebrow={`${ref} · ${formatDate(time)}`}
        title={name}
        text={`Family ticket for ${familyMembers(people)}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {phone && (
              <a
                href={`https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "92")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center rounded-full bg-[#25d366] px-5 text-[14px] font-semibold text-white transition hover:brightness-110"
              >
                WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className="inline-flex h-10 items-center rounded-full border border-primary/15 bg-white px-5 text-[14px] font-medium text-primary/80 transition hover:border-primary/35">
                Email
              </a>
            )}
            <form action={deleteEventLead}>
              <input type="hidden" name="ref" value={ref} />
              <ConfirmButton message="Delete this lead from the dashboard? Its row in the Google Sheet stays." className="inline-flex h-10 items-center rounded-full border border-crimson/25 bg-white px-5 text-[14px] font-medium text-crimson transition hover:bg-crimson hover:text-white">
                Delete
              </ConfirmButton>
            </form>
          </div>
        }
      />

      {entered ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-emerald-700 px-6 py-5 text-white">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/20 text-[1.5rem]">
              ✓
            </span>
            <div>
              <p className="font-display text-[1.4rem] leading-tight font-semibold">Entered</p>
              <p className="text-[14px] text-white/90">
                {formatDate(entered.time)} · by {entered.by}
              </p>
            </div>
          </div>
          <form action={undoFamilyEntered}>
            <input type="hidden" name="ref" value={ref} />
            <ConfirmButton message="Undo this entry? The family will show as not entered." className="inline-flex h-10 items-center rounded-full border border-white/40 px-5 text-[14px] font-medium text-white transition hover:bg-white hover:text-emerald-700">
              Undo
            </ConfirmButton>
          </form>
        </div>
      ) : (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white px-6 py-5 ring-1 ring-primary/[0.08]">
          <div>
            <p className="font-display text-[1.2rem] font-semibold">Not entered yet</p>
            <p className="text-[14px] text-primary/60">When this family arrives, mark them as entered.</p>
          </div>
          <form action={markFamilyEntered}>
            <input type="hidden" name="ref" value={ref} />
            <button type="submit" className="inline-flex h-13 items-center gap-2 rounded-full bg-emerald-700 px-8 text-[16px] font-semibold text-white shadow-[0_14px_30px_-14px_rgb(5_150_105_/_0.9)] transition hover:bg-emerald-800">
              ✓ Mark as entered
            </button>
          </form>
        </div>
      )}

      <Card title="Family ticket">
        <div className="max-w-[60rem]">
          <EventTicket details={{ ref, name, email, phone, city, people }} />
        </div>
      </Card>

      <Card title="Details" className="mt-6">
        <dl className="divide-y divide-primary/[0.07]">
          {details.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[10rem_1fr] gap-4 py-2.5 text-[14px] max-sm:grid-cols-1 max-sm:gap-0.5">
              <dt className="text-primary/60">{label}</dt>
              <dd className="font-medium break-words">{value || "—"}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  );
}
