"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";

// Text cut to two lines with a "Read more" toggle. With `more`, `text` shows in full instead and
// `more` is added after it when expanded (e.g. the About hero: two paragraphs, then a third).
export function ReadMoreText({
  text,
  more,
  moreLabel = "Read more",
  lessLabel = "Read less",
  className = "",
  textClassName = "",
}: {
  text: ReactNode;
  more?: ReactNode;
  moreLabel?: string;
  lessLabel?: string;
  className?: string;
  textClassName?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const clamped = !expanded && more === undefined;

  // Opening or closing changes the page's height, so the pinned sections (and every scroll
  // animation below) measure again; without this a locked section overlaps or jumps.
  const toggled = useRef(false);
  useEffect(() => {
    if (!toggled.current) return;
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [expanded]);

  return (
    <div className={`mt-6 max-w-[41em] motion-safe:animate-rise ${className}`} style={{ animationDelay: "520ms" }}>
      <p
        className={`${clamped ? "line-clamp-2" : ""} text-[clamp(0.9375rem,1.05vw,1.25rem)] leading-[1.75] text-light/70 ${textClassName}`}
      >
        {text}
        {expanded && more}
      </p>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => {
          toggled.current = true;
          setExpanded(!expanded);
        }}
        className="mt-2 inline-flex cursor-pointer text-sm font-semibold text-light underline decoration-light/40 underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light"
      >
        {expanded ? lessLabel : moreLabel}
      </button>
    </div>
  );
}
