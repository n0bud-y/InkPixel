import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteLead, markEntered, undoEntered } from "@/app/admin/actions";
import { ConfirmButton, PrintButton } from "@/components/admin/client";
import { Card, PageHeader, formatDate } from "@/components/admin/ui";
import { LeadQr } from "@/components/entry/LeadQr";
import { PassImage } from "@/components/entry/PassImage";
import { ageInMonths, classLabel } from "@/lib/admin/entry-schema";
import { requireAdmin } from "@/lib/admin/session";
import { formatPassNo, read } from "@/lib/admin/store";

export const metadata: Metadata = { title: "Lead" };

// One lead, laid out like the club's paper entry form (and printable).
export default async function LeadPage(props: PageProps<"/admin/leads/[id]">) {
  const { id } = await props.params;
  await requireAdmin(`/admin/leads/${encodeURIComponent(id)}`);
  const { leads, links } = await read();
  const lead = leads.find((item) => item.id === id);
  if (!lead) notFound();
  const link = links.find((item) => item.id === lead.linkId);
  const { candidate, dog } = lead.entry;
  const months = ageInMonths(dog.dob);
  const whatsapp = candidate.ownerMobile.replace(/\D/g, "").replace(/^0/, "92");

  return (
    <>
      <div className="mb-4 print:hidden">
        <Link href="/admin/leads" className="text-[14px] font-medium text-primary/60 hover:text-crimson">
          ← All leads
        </Link>
      </div>
      <PageHeader
        eyebrow={`Pass no. ${formatPassNo(lead.passNo)} · ${formatDate(lead.createdAt)}`}
        title={`${dog.dogName} — ${candidate.ownerName}`}
        text={link ? `From the link for “${link.label}”` : undefined}
        action={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-full bg-[#25d366] px-5 text-[14px] font-semibold text-white transition hover:brightness-110"
            >
              WhatsApp owner
            </a>
            <PrintButton />
            <form action={deleteLead}>
              <input type="hidden" name="id" value={lead.id} />
              <ConfirmButton message="Delete this lead for good?" className="inline-flex h-10 items-center rounded-full border border-crimson/25 bg-white px-5 text-[14px] font-medium text-crimson transition hover:bg-crimson hover:text-white">
                Delete
              </ConfirmButton>
            </form>
          </div>
        }
      />

      {/* At the gate: staff scan the pass's QR code, which opens this page, and mark the entry. */}
      {lead.enteredAt ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-emerald-600 px-6 py-5 text-white">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/20 text-[1.5rem]">
              ✓
            </span>
            <div>
              <p className="font-display text-[1.4rem] leading-tight font-semibold">Entered</p>
              <p className="text-[14px] text-white/85">
                {formatDate(lead.enteredAt)}
                {lead.enteredBy ? ` · by ${lead.enteredBy}` : ""}
              </p>
            </div>
          </div>
          <form action={undoEntered} className="print:hidden">
            <input type="hidden" name="id" value={lead.id} />
            <ConfirmButton message="Undo this entry? The lead will show as not entered." className="inline-flex h-10 items-center rounded-full border border-white/40 px-5 text-[14px] font-medium text-white transition hover:bg-white hover:text-emerald-700">
              Undo
            </ConfirmButton>
          </form>
        </div>
      ) : (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white px-6 py-5 ring-1 ring-primary/[0.08] print:hidden">
          <div>
            <p className="font-display text-[1.2rem] font-semibold">Not entered yet</p>
            <p className="text-[14px] text-primary/55">When this exhibitor arrives at the show, mark them as entered.</p>
          </div>
          <form action={markEntered}>
            <input type="hidden" name="id" value={lead.id} />
            <button type="submit" className="inline-flex h-13 items-center gap-2 rounded-full bg-emerald-600 px-8 text-[16px] font-semibold text-white shadow-[0_14px_30px_-14px_rgb(5_150_105_/_0.9)] transition hover:bg-emerald-700">
              ✓ Mark as entered
            </button>
          </form>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2 print:grid-cols-1">
        <div className="flex items-center justify-between gap-4 rounded-3xl bg-primary px-6 py-5 text-light xl:col-span-2 print:col-span-1">
          <div>
            <p className="font-mono text-[11px] tracking-[0.18em] text-coral uppercase">Pass number</p>
            <p className="font-display text-[2.4rem] leading-none font-semibold tracking-[0.04em]">{formatPassNo(lead.passNo)}</p>
            <p className="mt-2 text-[13px] text-light/60">{classLabel(dog.showClass)}</p>
          </div>
          <LeadQr leadId={lead.id} className="size-24 shrink-0 sm:size-28" />
        </div>
        <Card title="1 · Candidate info">
          <Details
            rows={[
              ["Owner", candidate.ownerName],
              ["Mobile", candidate.ownerMobile],
              ["Email", candidate.email],
              ["Address", candidate.address],
              ["Handler", candidate.handlerName || "The owner"],
              ["Handler's mobile", candidate.handlerMobile || (candidate.handlerName ? "" : candidate.ownerMobile)],
            ]}
          />
        </Card>
        <Card title="2 · Dog info">
          <Details
            rows={[
              ["Name", dog.dogName],
              ["Breed", dog.breed],
              ["Gender", dog.gender === "male" ? "Male" : "Female"],
              ["Date of birth", `${dog.dob}${months !== null ? ` (${months} months on the show day)` : ""}`],
              ["Show class", classLabel(dog.showClass)],
              ["Microchip / tattoo no.", dog.microchip],
              ["PK no.", dog.pk],
              ["Sire", [dog.sire, dog.sireReg && `Reg# ${dog.sireReg}`].filter(Boolean).join(" · ")],
              ["Dam", [dog.dam, dog.damReg && `Reg# ${dog.damReg}`].filter(Boolean).join(" · ")],
              ["Breeder", dog.breeder],
            ]}
          />
        </Card>
      </div>
      <p className="mt-6 text-[13px] text-primary/50">
        The owner confirmed the details and agreed to the show&apos;s rules when submitting.
      </p>

      <Card title="Entry pass" className="mt-6 print:hidden">
        <p className="mb-4 text-[14px] text-primary/60">Download the pass and send it to the exhibitor. Staff scan its QR code at the gate to open this page.</p>
        <PassImage
          leadId={lead.id}
          fileName={`pass-${formatPassNo(lead.passNo)}`}
          details={{
            passNo: formatPassNo(lead.passNo),
            dogName: dog.dogName,
            breed: dog.breed,
            showClass: classLabel(dog.showClass),
            owner: candidate.handlerName ? `${candidate.ownerName} / ${candidate.handlerName}` : candidate.ownerName,
          }}
        />
      </Card>
    </>
  );
}

function Details({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="divide-y divide-primary/[0.07]">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[10rem_1fr] gap-4 py-2.5 text-[14px] max-sm:grid-cols-1 max-sm:gap-0.5">
          <dt className="text-primary/55">{label}</dt>
          <dd className="font-medium break-words">{value || <span className="text-primary/30">—</span>}</dd>
        </div>
      ))}
    </dl>
  );
}
