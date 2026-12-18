import { DropIcon } from "@/components/ui/Button";

// The studio's services, sliding past between an article and what follows it.
const services = [
  "Website Design",
  "Web Development",
  "Branding",
  "SEO",
  "Digital Marketing",
  "Mobile Apps",
  "Custom Software",
  "AI Automation",
];

// The navy ribbon behind: what the studio does, in short.
const motto = ["Design", "Develop", "Launch", "Grow", "Ink Pixel Studios", "Karachi"];

// One band: two identical halves sliding by one half forever (animate-marquee), so the loop is
// seamless. Each half lists the words twice, to cover the widest screens.
function Ribbon({ words, className, reverse = false }: { words: string[]; className: string; reverse?: boolean }) {
  return (
    <div className={`w-[calc(100%+6rem)] -translate-x-12 overflow-hidden py-[clamp(0.9rem,1.5vw,1.75rem)] ${className}`}>
      <div
        className={`flex w-max motion-safe:animate-marquee ${reverse ? "[animation-direction:reverse] [animation-duration:70s]" : ""}`}
      >
        {[0, 1].map((half) => (
          <ul key={half} className="flex shrink-0 items-center">
            {[...words, ...words].map((word, index) => (
              <li
                key={index}
                className="flex items-center gap-[clamp(1.25rem,2.2vw,2.75rem)] pr-[clamp(1.25rem,2.2vw,2.75rem)] font-display text-[clamp(1.25rem,2.2vw,2.6rem)] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap"
              >
                {word}
                <DropIcon className="h-auto w-[0.6em] shrink-0 opacity-80" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

// Between a blog post and the section after it (its FAQ, or more posts): two slightly tilted
// ribbons crossing, the services on the brand gradient sliding left over a navy motto ribbon
// sliding right. The background is white above (the article) and `below` underneath, so the
// ribbons join the two sections. The band reaches 1 px into both neighbours (-my-px): edges that
// only touch show a faint dark line while the smooth scroller moves the page by fractions of a
// pixel (e.g. at 125% display scaling). It clips only sideways and sits above the next section
// (z-10), so the gradient ribbon's shadow fades out over it instead of ending in a hard line.
// Decorative (hidden from screen readers); still for visitors who prefer reduced motion.
export function ArticleMarquee({ below }: { below: "cream" | "navy" }) {
  return (
    <div
      aria-hidden="true"
      className={`relative isolate z-10 -my-px grid grid-cols-[minmax(0,1fr)] overflow-x-clip py-[clamp(2.75rem,4.5vw,5rem)] ${
        below === "cream" ? "bg-[linear-gradient(to_bottom,#fff_50%,#fffdfa_50%)]" : "bg-[linear-gradient(to_bottom,#fff_50%,var(--primary)_50%)]"
      }`}
    >
      <div className="[grid-area:1/1] self-center">
        <Ribbon words={motto} reverse className="rotate-[2.5deg] bg-primary text-white/60" />
      </div>
      <div className="[grid-area:1/1] self-center">
        <Ribbon words={services} className="-rotate-[2deg] bg-brand-gradient text-white shadow-[0_24px_60px_-24px_rgb(201_29_76_/_0.65)]" />
      </div>
    </div>
  );
}
