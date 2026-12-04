import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/images/logo.png";
import { EntryForm } from "@/components/entry/EntryForm";
import { EntryNotice } from "@/components/entry/EntryNotice";
import { eventWhen, getEvent } from "@/content/events";
import { classLabel } from "@/lib/admin/entry-schema";
import { formatPassNo, read } from "@/lib/admin/store";

// A client's dog-show entry form, behind a one-time link made in the dashboard (/admin/links):
// the form while the link is waiting; "already submitted" once it has been used; "not valid" for
// a cancelled or unknown link. Never indexed, and read fresh on every visit.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dog Show Entry Form",
  robots: { index: false, follow: false },
};

const EVENT_SLUG = "all-breed-cacib-dog-show-karachi-2026";

export default async function EntryPage(props: PageProps<"/entry/[token]">) {
  const { token } = await props.params;
  const { links, leads } = await read();
  const link = links.find((item) => item.token === token);
  const lead = link?.leadId ? leads.find((item) => item.id === link.leadId) : undefined;
  const event = getEvent(EVENT_SLUG);
  const when = event ? eventWhen(event) : null;

  return (
    <div className="relative isolate min-h-svh overflow-hidden bg-primary bg-grid text-light">
      {/* Brand glow behind the card. */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 -z-10 size-[44rem] -translate-x-1/2 rounded-full bg-crimson/25 blur-[140px] motion-safe:animate-glow-pulse" />

      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8">
        <Link href="/" aria-label="Ink Pixel Studios home">
          <Image src={logo} alt="Ink Pixel Studios" className="h-9 w-auto sm:h-10" priority />
        </Link>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-light/70 uppercase">Entry form</span>
      </header>

      <main className="mx-auto max-w-4xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="text-center motion-safe:animate-rise">
          <p className="font-mono text-[11px] tracking-[0.2em] text-coral uppercase">Karachi 2026 · Entry form</p>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(1.9rem,4.6vw,3.4rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
            All Breed International{" "}
            <span className="bg-brand-gradient bg-clip-text text-transparent">CACIB Dog Show</span>
          </h1>
          {event && (
            <ul className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2.5 text-[13px] text-light/80">
              {when && <Chip>{when.date} · {when.time}</Chip>}
              <Chip>{event.venue.name}</Chip>
              {event.judge && (
                <Chip>
                  Judge: {event.judge.name} ({event.judge.country})
                </Chip>
              )}
            </ul>
          )}
        </div>

        <div className="mt-10 sm:mt-12">
          {!link || link.status === "cancelled" ? (
            <EntryNotice tone="info" title="This link is not valid" text="The entry form link may be wrong or no longer active. Please ask us for a new link." />
          ) : link.status === "submitted" ? (
            <EntryNotice
              tone="success"
              title="Your form is already submitted"
              text="We've received your entry with this link. Our team will contact you with the next steps. If you need to change something, contact us."
              pass={
                lead && {
                  leadId: lead.id,
                  details: {
                    passNo: formatPassNo(lead.passNo),
                    dogName: lead.entry.dog.dogName,
                    breed: lead.entry.dog.breed,
                    showClass: classLabel(lead.entry.dog.showClass),
                    owner: lead.entry.candidate.handlerName
                      ? `${lead.entry.candidate.ownerName} / ${lead.entry.candidate.handlerName}`
                      : lead.entry.candidate.ownerName,
                  },
                }
              }
            />
          ) : (
            <EntryForm token={token} />
          )}
        </div>

        <p className="mt-8 text-center text-[12px] text-light/45">
          Organised by {event?.organizer ?? "Pakistan German Shepherd Dog Club"} · Powered by Ink Pixel Studios
        </p>
      </main>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <li className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 backdrop-blur-sm">{children}</li>;
}
