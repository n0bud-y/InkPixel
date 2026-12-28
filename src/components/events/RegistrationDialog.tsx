"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollSmoother } from "@/lib/gsap";
import { PEOPLE_MAX, PEOPLE_MIN, checkRegistration, familyMembers, type RegistrationErrors, type RegistrationFields } from "@/lib/registrations/registration";
import type { BookingEvent } from "./BookingDialog";
import { EventTicket, loadTicketDesign } from "./EventTicket";
import { sheen } from "./styles";

type Sent = RegistrationFields & { ref: string };

// The same fields as the dog show's entry form (src/components/entry/EntryForm.tsx).
const input =
  "mt-1.5 block w-full rounded-xl border border-primary/15 bg-white px-4 py-3 text-[16px] text-primary outline-none transition duration-200 placeholder:text-primary/40 hover:border-primary/30 focus:border-crimson/70 focus:ring-4 focus:ring-crimson/10 aria-invalid:border-crimson";

// Which ad or site the visitor came from, for the sheet: the link's own utm tags when the ad has
// them, otherwise the click id each ad network adds by itself, otherwise the site they came from.
function visitSource() {
  const query = new URLSearchParams(window.location.search);
  const utm = ["utm_source", "utm_medium", "utm_campaign", "utm_content"].map((name) => query.get(name)).filter(Boolean);
  if (utm.length) return utm.join(" / ");
  if (query.has("gclid") || query.has("gbraid") || query.has("wbraid")) return "Google ad";
  if (query.has("ttclid")) return "TikTok ad";
  if (query.has("fbclid")) return "Facebook / Instagram";
  try {
    const from = new URL(document.referrer).hostname.replace(/^www\./, "");
    if (from && from !== window.location.hostname.replace(/^www\./, "")) return from;
  } catch {
    // No referrer.
  }
  return "Direct link";
}

// The registration popup on a free event's page (28 Dec 2026): the booking popup's frame
// (BookingDialog) with a short form: name, mobile, how many family members are coming, city,
// and email (optional). It is sent to /api/registrations, which saves it and adds it to the Google
// Sheet; the family's ticket (EventTicket), to download, then takes the form's place.
export function RegistrationDialog({
  event,
  mapUrl,
  shareUrl,
  closed,
  open,
  onClose,
}: {
  event: BookingEvent;
  mapUrl: string;
  /** The page's full address, for "Share on WhatsApp". */
  shareUrl: string;
  /** The event has started: the popup says registration is closed. */
  closed: boolean;
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const key = useRef("");
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<"busy" | "closed" | "failed" | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      ScrollSmoother.get()?.paused(true);
      // Ahead of time, so the ticket shows soon after registering; it's tried again then if this fails.
      loadTicketDesign().catch(() => undefined);
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);

  const close = () => {
    ScrollSmoother.get()?.paused(false);
    onClose();
  };

  const submit = async (form: HTMLFormElement) => {
    if (sending) return;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const checked = checkRegistration(values);
    if (!checked.ok) {
      setErrors(checked.errors);
      const first = ["name", "phone", "people", "city", "email"].find((name) => name in checked.errors);
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setProblem(null);
    setSending(true);
    // The same key for every try of this form, so pressing again after a lost connection doesn't
    // register the family twice.
    key.current ||= Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, "0")).join("");
    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...checked.data, website: values.website, key: key.current, source: visitSource() }),
      });
      const result = (await response.json()) as { ok: true; ref: string } | { ok: false; reason: string };
      if (result.ok) {
        setSent({ ...checked.data, ref: result.ref });
        // Google Analytics' standard "lead" event (the tag is in the root layout).
        (window as { gtag?: (...args: unknown[]) => void }).gtag?.("event", "generate_lead", { event_label: event.slug });
      } else setProblem(result.reason === "busy" || result.reason === "closed" ? result.reason : "failed");
    } catch {
      setProblem("failed");
    }
    setSending(false);
  };

  const whatsapp = (text: string, number = "") => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

  return (
    <dialog
      ref={dialog}
      // The browser sends "close" a little late: ignored if the popup is already open again.
      onClose={() => {
        if (!dialog.current?.open) close();
      }}
      onClick={(clickEvent) => {
        if (clickEvent.target === dialog.current) close();
      }}
      aria-labelledby="registration-title"
      className="m-auto max-h-[min(94svh,56rem)] w-[min(38rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] bg-light p-0 text-primary shadow-[0_40px_120px_-30px_rgb(10_12_30_/_0.8)] backdrop:bg-primary/70 backdrop:backdrop-blur-sm open:flex motion-safe:open:animate-pop-in"
    >
      {/* The header stays put; the rest scrolls below it. */}
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-primary/10 bg-light px-6 py-5 sm:px-8">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-crimson uppercase">{sent ? "You're registered" : closed ? "Registration is closed" : "Register free"}</p>
          <h2 id="registration-title" className="mt-1 font-display text-[clamp(1.25rem,2.4vw,1.6rem)] leading-tight font-semibold">
            {event.title}
          </h2>
          <p className="mt-1 text-[13px] text-primary/65">
            {event.when} · {event.venue}
          </p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="grid cursor-pointer size-10 shrink-0 place-items-center rounded-full border border-primary/15 text-primary/70 transition hover:rotate-90 hover:border-primary/30 hover:text-primary"
        >
          <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="scrollbar-brand min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8 sm:py-7">
        {sent ? (
          <div className="motion-safe:animate-rise">
            <h3 ref={done} tabIndex={-1} className="font-display text-[clamp(1.4rem,3vw,1.8rem)] leading-tight font-semibold outline-none">
              See you there, {sent.name.split(" ")[0]}!
            </h3>
            <p className="mt-2 mb-5 text-[14px] leading-relaxed text-primary/70">This is your family ticket. Download it and show it at the entrance.</p>
            <EventTicket details={sent} />
            {sent.email && (
              <p className="mt-4 text-[14px] leading-relaxed text-primary/70">
                A confirmation email is on its way to <span className="font-semibold break-words text-primary">{sent.email}</span>. If you don&apos;t see it, look in your spam folder.
              </p>
            )}
            <dl className="mt-5 grid grid-cols-2 gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-primary/10">
              <div>
                <dt className="text-[12px] text-primary/60">Registration number</dt>
                <dd className="mt-0.5 font-display text-[1.35rem] leading-tight font-semibold text-crimson select-all">{sent.ref}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-primary/60">Admits</dt>
                <dd className="mt-0.5 font-display text-[1.35rem] leading-tight font-semibold">{familyMembers(sent.people)}</dd>
              </div>
            </dl>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center rounded-full border border-primary/15 px-5 text-[15px] font-medium text-primary/80 transition hover:border-primary/35 hover:text-primary"
              >
                Get directions<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a
                href={whatsapp(`${event.title}. ${event.when}. Free entry, families only. Register here: ${shareUrl}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center rounded-full border border-primary/15 px-5 text-[15px] font-medium text-primary/80 transition hover:border-primary/35 hover:text-primary"
              >
                Share on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        ) : closed ? (
          <p className="text-[15px] leading-relaxed text-primary/75">The event has started, so registration is closed. Thank you to every family who registered.</p>
        ) : (
          <form
            noValidate
            onSubmit={(submitEvent) => {
              submitEvent.preventDefault();
              void submit(submitEvent.currentTarget);
            }}
            onChange={(changeEvent) => {
              const { name } = changeEvent.target as unknown as HTMLInputElement;
              if (name in errors) setErrors((current) => ({ ...current, [name]: undefined }));
            }}
          >
            <p className="text-[14px] text-primary/70">Free entry. This is a family show: one form and one ticket for the whole family, at least two people.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field label="Full name" name="name" required error={errors.name} className="sm:col-span-2">
                <input id="reg-name" name="name" autoComplete="name" maxLength={120} required className={input} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name && "reg-name-error"} />
              </Field>
              <Field label="Mobile number" name="phone" required error={errors.phone}>
                <input id="reg-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" maxLength={24} required className={input} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone && "reg-phone-error"} />
              </Field>
              <Field label="Family members coming" name="people" required error={errors.people}>
                <select id="reg-people" name="people" defaultValue="" required className={`${input} h-[3.125rem] cursor-pointer`} aria-invalid={Boolean(errors.people)} aria-describedby={errors.people && "reg-people-error"}>
                  <option value="" disabled>
                    Including you
                  </option>
                  {Array.from({ length: PEOPLE_MAX - PEOPLE_MIN + 1 }, (_, index) => index + PEOPLE_MIN).map((count) => (
                    <option key={count} value={count}>
                      {familyMembers(count)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Your city" name="city" required error={errors.city}>
                <input id="reg-city" name="city" autoComplete="address-level2" placeholder="e.g. Hyderabad" maxLength={80} required className={input} aria-invalid={Boolean(errors.city)} aria-describedby={errors.city && "reg-city-error"} />
              </Field>
              <Field label="Email (optional)" name="email" hint="We'll send your confirmation here." error={errors.email}>
                <input id="reg-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} className={input} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "reg-email-error" : "reg-email-hint"} />
              </Field>
            </div>
            {/* Hidden from people; only bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px]">
              <label htmlFor="reg-website">Website</label>
              <input id="reg-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            {problem && (
              <p role="alert" className="mt-5 rounded-xl bg-crimson/[0.07] px-4 py-3 text-[14px] leading-relaxed text-crimson">
                {problem === "closed" ? (
                  "Registration is closed: the event has started."
                ) : (
                  <>
                    {problem === "busy" ? "Too many tries from this connection. Wait a few minutes, or " : "Your form couldn't be sent. Check your connection and try again, or "}
                    <a href={whatsapp(`Hi, I want to register my family for ${event.title}.`, event.whatsapp)} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                      register on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    .
                  </>
                )}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className={`mt-6 flex h-14 w-full items-center justify-center rounded-full bg-brand-gradient text-[16px] font-semibold text-white shadow-[0_14px_34px_-12px_rgb(201_29_76_/_0.8)] disabled:opacity-60 ${sheen}`}
            >
              {sending ? "Registering…" : "Get my family ticket"}
            </button>
            <p className="mt-4 text-center text-[12px] leading-relaxed text-primary/60">
              We use your details to contact you about this event. See our{" "}
              <a href="/privacy-policy" target="_blank" className="underline underline-offset-2 hover:text-primary">
                Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}

function Field({ label, name, required = false, hint, error, className, children }: { label: string; name: string; required?: boolean; hint?: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={`reg-${name}`} className="text-[13px] font-semibold text-primary/80">
        {label}
        {required && <span className="text-crimson"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`reg-${name}-hint`} className="mt-1.5 text-[12px] text-primary/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`reg-${name}-error`} className="mt-1.5 text-[13px] font-medium text-crimson">
          {error}
        </p>
      )}
    </div>
  );
}
