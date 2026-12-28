import couple from "@/assets/images/events/dar-e-nijaat-abdullah-mall/couple.webp";
import pair from "@/assets/images/events/dar-e-nijaat-abdullah-mall/pair.webp";
import poster from "@/assets/images/events/dar-e-nijaat-abdullah-mall/poster.jpg";
import shareImage from "@/assets/images/events/dar-e-nijaat-abdullah-mall/share.jpg";
import type { SiteEvent } from "@/content/events";
import { siteConfig } from "@/lib/site";

// Dar-e-Nijaat: The Grand Finale at Abdullah Mall, Hyderabad (28 Dec 2026, project head): a free
// screening for families, marketed by the studio, at /events/dar-e-nijaat-abdullah-mall (the link
// used in the ads), with a registration form instead of paid tickets. Facts from the mall's Facebook
// post and poster. It has its own page file (src/app/(site)/events/dar-e-nijaat-abdullah-mall/), so
// it isn't in `events` (src/content/events.ts), whose events get the ticket page; the /events list
// and the sitemap add it from here.

const event: SiteEvent = {
  slug: "dar-e-nijaat-abdullah-mall",
  title: "Dar-e-Nijaat Grand Finale at Abdullah Mall, Hyderabad",
  excerpt:
    "Watch the last episode of Dar-e-Nijaat on the big screen at Abdullah Mall, Qasimabad, Hyderabad. Friday 1 January 2027, 8:00 PM. Free entry, families only.",
  start: "2027-01-01T20:00:00+05:00",
  end: null,
  venue: {
    name: "Abdullah Mall",
    address: "Qasimabad, Hyderabad",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Abdullah+Mall+Qasimabad+Hyderabad",
  },
  // Without the poster's text: the card on /events crops its picture to fit.
  poster: { src: couple, alt: "The lead couple of Dar-e-Nijaat, heads together" },
  banner: null,
  gallery: [],
  galleryCredit: null,
  about: [
    "The story that kept you waiting every week comes to its end. Watch the last episode of Dar-e-Nijaat with the whole family, on the big screen at Abdullah Mall, Qasimabad.",
    "Entry is free and for families only. This is a family show, so there are no tickets for one person. Register with your name, mobile number, and how many family members are coming, and your family ticket is ready to download.",
  ],
  highlights: ["Free entry", "Families only", "Last episode", "On the big screen", "Qasimabad, Hyderabad"],
  audience: [],
  organizer: "Abdullah Mall",
  partner: "Marketing partner: Ink Pixel Studios",
  partners: ["Abdullah Mall", "Ink Pixel Studios"],
  judge: null,
  currency: "PKR",
  tickets: [{ name: "Family entry", price: 0, entry: null, description: "Free entry for families.", includes: "The whole family", exhibitor: false }],
  bookingOpen: true,
  payment: { raastId: null, accountTitle: null, bank: null, qr: null, link: null },
  // The studio's number, as on the dog show.
  whatsapp: siteConfig.phone.tel.replace(/\D/g, ""),
  phones: [siteConfig.phone.display],
  facebookUrl: null,
  faqs: [
    { question: "Is entry really free?", answer: "Yes. There is nothing to pay. You only need your free family ticket, and entry is for families only." },
    { question: "When and where is it?", answer: "Friday 1 January 2027 at 8:00 PM, at Abdullah Mall, Qasimabad, Hyderabad." },
    { question: "What will be shown?", answer: "The grand finale of Dar-e-Nijaat: the last episode, on the big screen." },
    {
      question: "How do I get my family ticket?",
      answer:
        "Press Register free and fill in your name, mobile number, and how many family members are coming. Your family ticket then shows on the screen: download it and show it at the entrance.",
    },
    { question: "Can I come alone?", answer: "No. This is a family show, so a ticket is for at least two family members." },
    { question: "Do we all need to register?", answer: "No. One person registers, and one ticket covers the whole family." },
  ],
};

export const darENijaat = {
  path: "/events/dar-e-nijaat-abdullah-mall",
  /** The picture shown when the link is shared (WhatsApp, Facebook): 1200 × 630. */
  share: {
    src: shareImage,
    alt: "Dar-e-Nijaat: the finale hits the big screen at Abdullah Mall, Qasimabad, Hyderabad. Friday 1 January 2027, 8:00 PM. Free entry, families only.",
  },
  /** Registration numbers start with it: DN-7K4PX. */
  refPrefix: "DN",
  /** The whole poster (cleaned up, 2160 × 2700), for the page's banner. */
  poster: {
    src: poster,
    alt: "Poster: Dar-e-Nijaat, The Grand Finale. The finale hits the big screen at Abdullah Mall, Qasimabad, Hyderabad, Friday 1 January 2027 at 8:00 PM. Free entry, for families only.",
  },
  /** The story box: two more of the drama's characters, and a line from the mall's own post. */
  story: {
    image: { src: pair, alt: "Two of the drama's characters sitting side by side in front of Abdullah Mall" },
    tagline: "Jis kahani ne har hafte aap ko intezaar karwaya, us ka aakhri episode ab poori family ke saath dekhein.",
  },
  event,
};
