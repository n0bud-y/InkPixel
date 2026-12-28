"use client";

import { sheen } from "./styles";

/** The event the booking box (EventSidebar) listens for to open its booking popup. */
export const OPEN_BOOKING = "event-booking:open";

// The booking box becomes ready a moment after this button, so an early press would be lost. The box
// answers the event by cancelling it; without an answer the press is kept for a few seconds, and the
// box takes it as soon as it is ready.
const KEEP_FOR = 10_000;
let pressedAt = 0;

function openBooking() {
  const answered = !window.dispatchEvent(new Event(OPEN_BOOKING, { cancelable: true }));
  pressedAt = answered ? 0 : Date.now();
}

/** Whether the button was pressed just before the booking box was ready (asked once). */
export function takeEarlyPress() {
  const early = pressedAt > 0 && Date.now() - pressedAt < KEEP_FOR;
  pressedAt = 0;
  return early;
}

// "Book now" outside the booking box (the event banner): opens the same booking popup. `label`
// changes its words, e.g. "Register free" on a free event.
export function BookNowButton({ label = "Book now", className = "" }: { label?: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={openBooking}
      className={`group/book inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand-gradient px-8 text-[16px] font-semibold text-white shadow-[0_16px_40px_-12px_rgb(201_29_76_/_0.85)] hover:shadow-[0_22px_46px_-12px_rgb(250_97_67_/_0.85)] ${sheen} ${className}`}
    >
      {label}
      <span aria-hidden="true" className="transition-transform duration-300 group-hover/book:translate-x-1">
        →
      </span>
    </button>
  );
}
