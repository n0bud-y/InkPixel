"use client";

import { useRef, type ComponentProps } from "react";
import { gsap, ScrollSmoother, ScrollTrigger, useGSAP } from "@/lib/gsap";

const PINNED = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

// A <section> that, on desktop (motion allowed), locks to the screen while its row marked
// `data-horizontal-track` slides sideways, until the row's last item reaches the row's right
// edge; then the page scrolls on. The section is pinned just below the fixed header when it
// fits on screen, otherwise with its bottom on the screen's bottom (so the row stays visible).
// GSAP marks the section data-pinned="true"; style the locked state with the group
// `group-data-[pinned=true]/hpin:` (e.g. let the row overflow instead of scrolling).
// Phones, tablets, reduced motion, and no JavaScript: nothing moves; the row should then be a
// sideways-scrolling list, so nothing is hidden.
export function HorizontalPin({ className, children, ...props }: ComponentProps<"section">) {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = section.current;
      const track = root?.querySelector<HTMLElement>("[data-horizontal-track]");
      if (!root || !track) return;

      const mm = gsap.matchMedia();
      mm.add(PINNED, () => {
        root.dataset.pinned = "true";
        // How far the row must move for its last item to end at the row's right edge.
        const distance = () => {
          const last = track.lastElementChild as HTMLElement | null;
          return last ? Math.max(0, last.offsetLeft + last.offsetWidth - track.clientWidth) : 0;
        };
        const header = () => document.querySelector("header")?.offsetHeight ?? 0;

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: () => (root.offsetHeight <= window.innerHeight - header() ? `top ${header()}px` : "bottom bottom"),
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // If the page is measured again while the section is locked (e.g. "Read more" opened
        // inside it), stay at the same point of the slide instead of jumping to wherever the old
        // scroll position now falls.
        const trigger = tween.scrollTrigger;
        let resume: number | null = null;
        const remember = () => {
          resume = trigger?.isActive ? trigger.progress : null;
        };
        const restore = () => {
          if (!trigger || resume === null) return;
          const target = trigger.start + resume * (trigger.end - trigger.start);
          resume = null;
          const smoother = ScrollSmoother.get();
          if (smoother) smoother.scrollTop(target);
          else window.scrollTo({ top: target, behavior: "instant" });
        };
        ScrollTrigger.addEventListener("refreshInit", remember);
        ScrollTrigger.addEventListener("refresh", restore);

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", remember);
          ScrollTrigger.removeEventListener("refresh", restore);
          delete root.dataset.pinned;
        };
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} className={["group/hpin", className].filter(Boolean).join(" ")} {...props}>
      {children}
    </section>
  );
}
