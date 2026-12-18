import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { faqs, type Faq as FaqItem } from "@/content/faq";
import { FaqTimeline } from "./FaqTimeline";

const studioIntro =
  "Ink Pixel Studios offers a wide array of technology and digital solutions such as mobile app development, web development, custom software development, AI development, cloud services, blockchain development, game development, digital marketing, staff augmentation, and technology consulting.";

// "Frequently Asked Questions": heading and an email prompt on the left, the questions on the
// right as a timeline, like the process section. The eyebrow numbers the section on its page (home, About,
// service pages). A blog post passes its own questions and intro line (Contentful).
export function Faq({
  eyebrow = "08 · FAQ",
  items = faqs,
  intro = studioIntro,
}: {
  eyebrow?: string;
  items?: FaqItem[];
  intro?: ReactNode;
}) {
  return (
    <section
      aria-labelledby="faq-title"
      className="relative isolate overflow-hidden bg-[#fffdfa]"
    >
      <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 pt-[clamp(4rem,6.15vw,7.25rem)] pb-[clamp(4rem,5.6vw,6.75rem)] lg:grid-cols-[minmax(0,646fr)_minmax(0,951fr)] lg:gap-x-[1.8vw]">
        <Reveal className="self-start">
          <div data-reveal className="mb-7">
            <Eyebrow tone="light">{eyebrow}</Eyebrow>
          </div>
          <SectionHeading
            id="faq-title"
            size="lg"
            tone="onLight"
            title={
              <>
                Frequently Asked <br />
                Questions
              </>
            }
          />
          {/* The link is underlined: its colour alone is too close to the text's to stand out. */}
          <p
            data-reveal
            className="mt-6 max-w-[34em] text-[clamp(1rem,1.25vw,1.5rem)] leading-[1.8] text-primary"
          >
            {intro}
          </p>
        </Reveal>

        <FaqTimeline name="faq" items={items} />
      </div>
    </section>
  );
}
