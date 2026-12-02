import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { serviceCategories } from "@/content/services";
import { withShowcaseIcons } from "@/content/showcase-icons";
import { ServiceTabs } from "./ServiceTabs";

// The tabs show the previous, more detailed icons (showcase-icons.ts), not the menu's.
const categories = serviceCategories.map((category) => ({ ...category, services: withShowcaseIcons(category.services) }));

export function ServicesShowcase() {
  return (
    <section
      aria-labelledby="services-title"
      className="relative isolate overflow-hidden bg-primary bg-grid"
    >
      {/* Soft glow at the bottom of the section. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[34%] -z-10 h-[45rem] w-[70rem] max-w-[140vw] -translate-x-1/2 translate-y-1/2 bg-[radial-gradient(closest-side,rgb(88_96_190_/_0.35),transparent)]"
      />

      <div className="container-site py-[clamp(4rem,5.4vw,6.5rem)]">
        <Reveal>
          <SectionHeading
            id="services-title"
            align="center"
            title={
              <>
                Your Trusted Digital Marketing Agency in Karachi
                <br className="max-sm:hidden" /> for Creative Growth Solutions
              </>
            }
            description="We believe that every business is different and has unique goals, challenges, and opportunities. That's why we at Ink Pixel Studios have customized solutions tailored to your specific needs. Whether its mobile app development and custom software solutions to artificial intelligence, cloud-based systems, blockchain architecture or digital marketing, if you are looking for a solution to your queries in Karachi, look no more because we are here to solve all your queries! 
"
          />  
        </Reveal>

        <Reveal y={60} start="top 80%" className="mt-[clamp(2.5rem,3.1vw,3.75rem)]">
          <ServiceTabs categories={categories} />
        </Reveal>
      </div>
    </section>
  );
}
