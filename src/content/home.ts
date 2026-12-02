// Home page content that is not in Contentful.
import type { StaticImageData } from "next/image";
import clientDrumond from "@/assets/images/testimonials/client-drumond.webp";
import clientGulbaan from "@/assets/images/testimonials/client-gulbaan.webp";
import clientIhr from "@/assets/images/testimonials/client-ihr.webp";
import clientPakArmoring from "@/assets/images/testimonials/client-pak-armoring.webp";

export type TestimonialStat = {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
};

export type Testimonial = {
  /** Shown to screen readers; also the photo's alt text. */
  client: string;
  image: StaticImageData;
  /** The testimonial text: one entry per paragraph. */
  quote: string[];
  /**
   * Id of the testimonial's video in Contentful (an asset, e.g. an MP4), so the file can be
   * replaced there. The play button only appears when this is set and the asset is published.
   */
  videoAssetId?: string;
  stats: TestimonialStat[];
};

// "What Our Clients Say About Us": the line under the heading (content document, 23 Oct 2026).
export const testimonialsIntro =
  "At Ink Pixel Studios, we believe that understanding our clients' goals is the foundation of every successful digital solution. We take the time to understand their ideas, challenges, and expectations before transforming them into practical technology solutions.";

// The clients' words, one per slide in order (content document, 23 Oct 2026; the project head
// confirmed they are from these clients). The first was the video slide's, removed on 26 Oct 2026
// (project head), and is unused now; the document also has a sixth, unused: "Ink Pixel Studios was
// able to leave a positive impression as they worked with us from our initial needs through to the
// final solution, seeing how our technology could then work for us."
const quotes = [
  "What Ink Pixel Studios delivered was exactly what we wanted. They understood our brand, captured our vision, and executed everything according to our expectations. Their approach made the entire process simple and straightforward.",
  "We needed a software solution that aligned with our business operations, and Ink Pixel Studios understood our requirements. Their personalized approach helped them develop a practical solution that worked for our business.",
  "The team made the app development process much smoother by keeping our end users and business objectives in mind. We were impressed by their attention to detail and their understanding of what we wanted to achieve.",
  "Ink Pixel Studios guided us through different strategies for automating repetitive tasks and improving our workflows. Their recommendations helped us understand how technology could make our everyday operations more efficient.",
  "What we valued most was the team's collaborative approach. They listened to our ideas, considered our feedback, and remained focused on developing a digital solution that genuinely suited our business requirements.",
];

// PLACEHOLDER (issue I8): the same results on every slide; none of these figures is a client's.
// Replace each with the client's real figures, with their permission.
const placeholderStats: Testimonial["stats"] = [
  { prefix: "+", value: 150, suffix: "%", label: "Project satisfaction rate" },
  { value: 65, suffix: "%", label: "Lower Acquisition Costs" },
  { value: 3, suffix: "x", label: "Improved CRO" },
  { value: 94, suffix: "%", label: "Clients Exceed Targets" },
];

// The clients' logo cards (from the project head, 23 Oct 2026). The first slide, a stand-in video
// review (stock footage), was removed on 26 Oct 2026 (project head); a real client video can be
// added back as a slide with `videoAssetId` (a Contentful asset) and a still as its `image`.
export const testimonials: Testimonial[] = [
  { quote: [quotes[1]], stats: placeholderStats, client: "IHR", image: clientIhr },
  { quote: [quotes[2]], stats: placeholderStats, client: "Gulbaan", image: clientGulbaan },
  { quote: [quotes[3]], stats: placeholderStats, client: "Drumond Auto Body", image: clientDrumond },
  { quote: [quotes[4]], stats: placeholderStats, client: "Pak Armoring", image: clientPakArmoring },
];

export type ProcessStep = {
  title: string;
  description: string;
};

// The process section: its heading and line, then the five phases, then the outcome ("Live").
// Heading, line, and phases from the content document (23 Oct 2026).
export const processIntro = {
  title: "Our Systematic Process.",
  description:
    "Successful technology solutions require thoughtful planning, reliable engineering, and a clear understanding of business requirements.",
};

export const processSteps: ProcessStep[] = [
  {
    title: "Discover & Define",
    description:
      "Before developing a solution, we take the time to understand your business, target audience, challenges, objectives, and technical requirements.",
  },
  {
    title: "Strategize & Architect",
    description:
      "We develop a structured product roadmap covering technology architecture, workflows, functionality, and security considerations.",
  },
  {
    title: "Design & Develop",
    description:
      "Using an agile development approach, we transform approved strategies into intuitive designs and functional digital products.",
  },
  {
    title: "Test & Validate",
    description:
      "Every solution undergoes thorough quality assurance to evaluate functionality, performance, compatibility, security, and reliability.",
  },
  {
    title: "Launch & Evolve",
    description:
      "Our work continues beyond deployment. We help launch your digital product, monitor its performance, troubleshoot technical issues, and implement improvements as your business requirements evolve.",
  },
];

export const processOutcome = {
  label: "Live",
  title: "Production & beyond",
  description:
    "From kickoff to launch in 12 weeks. Then we keep shipping with you, quarter after quarter.",
};
