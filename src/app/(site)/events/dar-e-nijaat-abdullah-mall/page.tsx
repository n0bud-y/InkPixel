import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { Thing } from "schema-dts";
import { BookNowButton } from "@/components/events/BookNowButton";
import { EventContact } from "@/components/events/EventContact";
import { EventPosterArt } from "@/components/events/EventPosterArt";
import { EventSidebar } from "@/components/events/EventSidebar";
import { chipHover } from "@/components/events/styles";
import { Reveal } from "@/components/motion/Reveal";
import { PageSchema } from "@/components/seo/PageSchema";
import { Accordion } from "@/components/ui/Accordion";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { darENijaat } from "@/content/dar-e-nijaat";
import { eventWhen, eventsPage, isPast } from "@/content/events";
import { absoluteUrl, breadcrumbSchema, faqSchema, pageMetadata } from "@/lib/seo";

// The Dar-e-Nijaat Grand Finale (28 Dec 2026, project head): another of the studio's events, so its
// page looks and works like the dog show's (src/app/(site)/events/[slug]/page.tsx): the banner with
// the poster, then the content on the left and the booking box on the right. Entry is free, so
// "Register free" opens a registration form (RegistrationDialog) instead of the booking popup.

const { event, path, poster, story, share: shared } = darENijaat;
const share = { url: shared.src.src, width: shared.src.width, height: shared.src.height, alt: shared.alt };

export const metadata: Metadata = pageMetadata({ title: event.title, description: event.excerpt, path, image: share });

// Rebuilt hourly, so registration closes on the page once the event has ended.
export const revalidate = 3600;

const sectionTitle = "font-display text-[clamp(1.6rem,2.4vw,2.4rem)] leading-tight font-semibold tracking-[-0.02em] text-primary";
const kicker = "font-mono text-[11px] tracking-[0.18em] text-crimson uppercase";

export default function DarENijaatPage() {
  const when = eventWhen(event);
  const past = isPast(event);

  // Its own Event schema: eventSchema() (src/lib/seo.ts) is written for the Karachi events.
  const schema = {
    "@type": "Event",
    "@id": `${absoluteUrl(path)}#event`,
    name: event.title,
    description: event.excerpt,
    url: absoluteUrl(path),
    image: absoluteUrl(share.url),
    startDate: event.start,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true,
    location: {
      "@type": "Place",
      name: event.venue.name,
      address: { "@type": "PostalAddress", streetAddress: "Qasimabad", addressLocality: "Hyderabad", addressRegion: "Sindh", addressCountry: "PK" },
    },
    organizer: { "@type": "Organization", name: event.organizer },
    offers: { "@type": "Offer", price: "0", priceCurrency: event.currency, availability: `https://schema.org/${past ? "SoldOut" : "InStock"}`, url: absoluteUrl(path) },
  } as Thing;

  return (
    <>
      <PageSchema
        path={path}
        page={{ type: "WebPage", title: event.title, description: event.excerpt }}
        items={[
          breadcrumbSchema([
            { name: eventsPage.name, path: "/events" },
            { name: event.title, path },
          ]),
          schema,
          faqSchema(event.faqs.map(({ question, answer }) => ({ question, answer: [answer] })), path),
        ]}
      />

      {/* The banner. */}
      <section aria-labelledby="event-title" className="relative isolate overflow-hidden bg-primary">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grid [mask-image:linear-gradient(to_bottom,#000,transparent_50rem)]" />
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -z-10 size-[54rem] max-w-[180vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(201_29_76_/_0.32),transparent)]"
        />
        <div className="container-site pt-32 pb-[clamp(3rem,5vw,5.5rem)] sm:pt-40">
          <nav aria-label="Breadcrumb" className="font-mono text-[12px] tracking-[0.12em] text-light/55 uppercase">
            <Link href="/events" className="hover:text-white">
              {eventsPage.name}
            </Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" className="text-light/80">
              {when.day} {when.month}
            </span>
          </nav>
          <div className="mt-6 grid gap-[clamp(2rem,4vw,4.5rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center">
            <div className="motion-safe:animate-rise">
              <Eyebrow>{event.highlights.slice(0, 2).join(" · ")}</Eyebrow>
              <h1 id="event-title" className="mt-5 font-display text-[clamp(2.25rem,4.2vw,4.75rem)] leading-[1.04] font-medium tracking-[-0.03em] text-white">
                {event.title}
              </h1>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[clamp(0.95rem,1.05vw,1.15rem)] text-light/85">
                <li>
                  <span className="text-coral">●</span> {when.date}, {when.time}
                </li>
                <li>
                  <span className="text-coral">●</span> {event.venue.name}, {event.venue.address}
                </li>
              </ul>
              {/* Register free opens the registration popup (the booking box listens). */}
              {!past && (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <BookNowButton label="Register free" />
                  <a
                    href={event.venue.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-14 items-center rounded-full px-7 text-[15px] font-medium text-white ring-1 ring-white/20 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-primary"
                  >
                    Get directions<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              )}
              <p className="mt-6 text-[14px] text-light/60">
                Presented by {event.organizer} · {event.partner}
              </p>
            </div>
            <EventPosterArt image={poster.src} alt={poster.alt} day={when.day} month={when.month} badges={["Free entry", "Families only"]} />
          </div>
        </div>
      </section>

      {/* Content and the booking box. */}
      <div className="bg-light pb-28 lg:pb-0">
        <div className="container-site grid gap-[clamp(2rem,3.5vw,4rem)] py-[clamp(3rem,5vw,6rem)] lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
          <div className="order-2 min-w-0 space-y-[clamp(3rem,5vw,5.5rem)] lg:order-1">
            {/* About. */}
            <Reveal>
              <section aria-labelledby="about-title">
                <p className={kicker}>About the event</p>
                <h2 id="about-title" className={`mt-2 ${sectionTitle}`}>
                  The Finale Hits the Big Screen
                </h2>
                <div className="mt-5 space-y-4 text-[clamp(1rem,1.1vw,1.15rem)] leading-[1.8] text-primary/80">
                  {event.about.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {event.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className={`cursor-default rounded-full bg-white px-4 py-2 text-[14px] font-medium text-primary shadow-[0_10px_24px_-16px_rgb(21_25_54_/_0.5)] ring-1 ring-primary/10 ${chipHover}`}
                    >
                      {highlight}
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>

            {/* The story: the dog show's judge box, with the drama's characters. */}
            <Reveal>
              <section
                aria-labelledby="story-title"
                className="group relative isolate overflow-hidden rounded-[1.75rem] bg-primary text-white transition duration-500 hover:-translate-y-1 hover:shadow-[0_40px_80px_-40px_rgb(201_29_76_/_0.7)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-24 -bottom-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(201_29_76_/_0.45),transparent)] motion-safe:animate-glow-pulse"
                />
                <div className="grid sm:grid-cols-2">
                  <div className="overflow-hidden">
                    <Image
                      src={story.image.src}
                      alt={story.image.alt}
                      sizes="(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 100vw"
                      className="h-64 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] sm:h-full"
                    />
                  </div>
                  <div className="p-[clamp(1.5rem,3vw,2.5rem)]">
                    <p className="font-mono text-[11px] tracking-[0.18em] text-coral uppercase">The Grand Finale</p>
                    <h2 id="story-title" className="mt-2 font-display text-[clamp(1.6rem,2.4vw,2.3rem)] leading-tight font-semibold">
                      Dar-e-Nijaat
                    </h2>
                    <p lang="ur-Latn" className="mt-5 text-[clamp(1rem,1.05vw,1.1rem)] leading-[1.75] text-light/85">
                      {story.tagline}
                    </p>
                  </div>
                </div>
              </section>
            </Reveal>

            {/* How registration works. */}
            <section aria-labelledby="how-title">
              <p className={kicker}>How to register</p>
              <h2 id="how-title" className={`mt-2 ${sectionTitle}`}>
                Register in Three Steps
              </h2>
              <ol className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  ["Press Register free", "One person fills in the form for the whole family."],
                  ["Tell us who's coming", "Your name, mobile number, city, and how many family members are coming, at least two."],
                  ["Get your ticket", "Your family ticket shows on the screen. Download it and show it at the entrance."],
                ].map(([title, text], index) => (
                  <li
                    key={title}
                    className="group relative rounded-[1.5rem] border border-dashed border-primary/20 p-6 transition duration-500 hover:-translate-y-1.5 hover:border-solid hover:border-coral/50 hover:bg-white hover:shadow-[0_30px_60px_-36px_rgb(201_29_76_/_0.55)]"
                  >
                    {/* The outlined number fills with the brand gradient on hover. */}
                    <span className="bg-clip-text font-display text-[2.5rem] leading-none font-semibold text-transparent [-webkit-text-stroke:1.5px_rgb(201_29_76_/_0.55)] group-hover:bg-brand-gradient-reverse group-hover:[-webkit-text-stroke-color:transparent]">
                      0{index + 1}
                    </span>
                    <h3 className="mt-3 font-display text-[1.15rem] font-semibold text-primary">{title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-primary/70">{text}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Venue. */}
            <Reveal>
              <section
                aria-labelledby="venue-title"
                className="group relative overflow-hidden rounded-[1.75rem] bg-white p-[clamp(1.5rem,3vw,2.5rem)] ring-1 ring-primary/10 transition duration-500 hover:shadow-[0_34px_70px_-40px_rgb(21_25_54_/_0.55)] sm:pr-40"
              >
                {/* A map pin with ripples, bobbing in the corner. */}
                <span aria-hidden="true" className="absolute top-8 right-8 hidden size-24 place-items-center sm:grid">
                  <span className="absolute size-16 rounded-full bg-coral/15 motion-safe:animate-ping" />
                  <span className="absolute size-10 rounded-full bg-coral/20" />
                  <svg viewBox="0 0 24 24" className="relative size-12 fill-crimson drop-shadow-[0_10px_14px_rgb(201_29_76_/_0.45)] motion-safe:animate-float-fast">
                    <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                  </svg>
                </span>
                <p className={kicker}>The venue</p>
                <h2 id="venue-title" className={`mt-2 ${sectionTitle}`}>
                  {event.venue.name}
                </h2>
                <p className="mt-3 text-[clamp(1rem,1.1vw,1.15rem)] text-primary/75">{event.venue.address}</p>
                <p className="mt-1 text-primary/60">
                  {when.date}, {when.time}
                </p>
                <a
                  href={event.venue.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-white transition duration-300 hover:-translate-y-0.5 hover:bg-crimson hover:shadow-[0_14px_30px_-12px_rgb(201_29_76_/_0.8)]"
                >
                  Get directions
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5">
                    ↗
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </section>
            </Reveal>

            {/* Information numbers, a question on WhatsApp, and sharing. */}
            <Reveal>
              <EventContact title={event.title} whatsapp={event.whatsapp} phones={event.phones} />
            </Reveal>

            {/* Organisers and partners. */}
            <Reveal>
              <section aria-labelledby="partners-title">
                <p className={kicker}>Organisers & partners</p>
                <h2 id="partners-title" className={`mt-2 ${sectionTitle}`}>
                  Brought to You By
                </h2>
                <p className="mt-4 text-[clamp(1rem,1.1vw,1.15rem)] leading-[1.75] text-primary/80">
                  Presented by <strong className="font-semibold text-primary">{event.organizer}</strong>. {event.partner}.
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {event.partners.map((name) => (
                    <li key={name} className={`cursor-default rounded-full border border-primary/15 px-4 py-2 text-[14px] text-primary/80 ${chipHover} hover:border-transparent`}>
                      {name}
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>

            {/* FAQ. */}
            {event.faqs.length > 0 && (
              <section aria-labelledby="faq-title">
                <p className={kicker}>FAQ</p>
                <h2 id="faq-title" className={`mt-2 ${sectionTitle}`}>
                  Questions, Answered
                </h2>
                <Accordion name="event-faq" items={event.faqs.map(({ question, answer }) => ({ question, answer: [answer] }))} defaultOpen={0} className="mt-6" />
              </section>
            )}
          </div>

          <aside aria-label="Registration" className="order-1 lg:order-2">
            <EventSidebar
              event={{
                slug: event.slug,
                title: event.title,
                when: `${when.date}, ${when.time}`,
                venue: event.venue.name,
                currency: event.currency,
                tickets: event.tickets,
                payment: { ...event.payment, qr: event.payment.qr?.src ?? null },
                whatsapp: event.whatsapp,
              }}
              date={when.date}
              time={when.time}
              day={when.day}
              month={when.month}
              start={event.start}
              mapUrl={event.venue.mapUrl}
              bookingOpen={event.bookingOpen}
              past={past}
              registration={{ shareUrl: absoluteUrl(path) }}
            />
          </aside>
        </div>
      </div>
    </>
  );
}
