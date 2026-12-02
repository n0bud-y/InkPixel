"use client";

import type { ReactNode } from "react";
import { useState } from "react";

export function ReadMoreText({
  text,
  className = "",
  textClassName = "",
}: {
  text: ReactNode;
  className?: string;
  textClassName?: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`mt-6 max-w-[41em] motion-safe:animate-rise ${className}`} style={{ animationDelay: "520ms" }}>
      <p
        className={`${expanded ? "" : "line-clamp-2"} text-[clamp(0.9375rem,1.05vw,1.25rem)] leading-[1.75] text-light/70 ${textClassName}`}
      >
        {text}
      </p>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="mt-2 inline-flex cursor-pointer text-sm font-semibold text-light underline decoration-light/40 underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light"
      >
        {expanded ? "Read less" : "Read more"}
      </button>
    </div>
  );
}
