"use client";

import { useEffect, useRef, useState } from "react";
import template from "@/assets/images/events/dar-e-nijaat-abdullah-mall/ticket.jpg";
import { familyMembers } from "@/lib/registrations/registration";
import { sheen } from "./styles";

// The Dar-e-Nijaat family ticket (29 Dec 2026, project head: like the dog show's pass, wide, with
// the poster, Abdullah Mall's and the studio's logos, and the form's details; no QR code). The
// design is an image (ticket.jpg, 2080 × 800) with the family's details written on it in the
// browser. Shown and downloaded as a JPEG (a PNG took slow phones seconds to make, and was six times
// bigger): on the visitor's thank-you screen (RegistrationDialog) and on the lead's page in the
// dashboard (/admin/event-leads/<number>).

const maroon = "#3a0508";

// Where each value goes on the design (measured on the image).
const TEAR = 1660; // the dashed line before the stub
const STUB_MIDDLE = 1870;

export type TicketDetails = { ref: string; name: string; email: string; phone: string; people: number };

type Text = { x: number; y: number; width: number; size: number; color: string; weight?: number; align?: CanvasTextAlign };

/** Writes `text` as big as fits its width (down to 60% of its size, then cut short with …). */
function write(context: CanvasRenderingContext2D, family: string, text: string, { x, y, width, size, color, weight = 700, align = "left" }: Text) {
  let px = size;
  context.font = `${weight} ${px}px ${family}`;
  while (context.measureText(text).width > width && px > size * 0.6) context.font = `${weight} ${--px}px ${family}`;
  let shown = text;
  while (shown.length > 1 && context.measureText(shown).width > width) shown = `${shown.slice(0, -2)}…`;
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = "middle";
  context.fillText(shown, x, y);
}

let design: Promise<HTMLImageElement> | undefined;

/** Loads the ticket's design, once. The form calls it when it opens, so the ticket is ready to be
 *  written the moment the family has registered. */
export function loadTicketDesign() {
  design ??= (async () => {
    const image = new Image();
    image.src = template.src;
    await image.decode();
    return image;
  })().catch((error) => {
    design = undefined; // try again next time
    throw error;
  });
  return design;
}

async function draw(family: string, { ref, name, email, phone, people }: TicketDetails) {
  const [image] = await Promise.all([loadTicketDesign(), document.fonts.load(`700 40px ${family}`), document.fonts.load(`800 40px ${family}`)]);
  const canvas = document.createElement("canvas");
  canvas.width = template.width;
  canvas.height = template.height;
  // Drawn once and read back at once: faster in memory than on a phone's graphics chip.
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("No canvas");

  // Rounded corners, and the notches at both ends of the tear line, in white.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.beginPath();
  context.roundRect(0, 0, canvas.width, canvas.height, 30);
  context.clip();
  context.drawImage(image, 0, 0);
  write(context, family, name, { x: 706, y: 424, width: 888, size: 46, color: "#ffffff" });
  write(context, family, email || "—", { x: 706, y: 527, width: 520, size: 32, color: "#ffffff" });
  write(context, family, phone || "—", { x: 1262, y: 527, width: 332, size: 32, color: "#ffffff" });
  write(context, family, String(people), { x: STUB_MIDDLE, y: 206, width: 320, size: 190, color: "#a3121f", weight: 800, align: "center" });
  write(context, family, people === 1 ? "family member" : "family members", { x: STUB_MIDDLE, y: 322, width: 330, size: 29, color: maroon, align: "center" });
  write(context, family, ref, { x: STUB_MIDDLE, y: 494, width: 330, size: 58, color: maroon, weight: 800, align: "center" });
  context.fillStyle = "#ffffff";
  for (const y of [0, canvas.height]) {
    context.beginPath();
    context.arc(TEAR + 2, y, 28, 0, Math.PI * 2);
    context.fill();
  }

  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/jpeg", 0.92));
}

export function EventTicket({ details }: { details: TicketDetails }) {
  const probe = useRef<HTMLSpanElement>(null);
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  const { ref, name, email, phone, people } = details;

  useEffect(() => {
    if (!probe.current) return;
    let current = true;
    let made = "";
    draw(getComputedStyle(probe.current).fontFamily, { ref, name, email, phone, people })
      .then((blob) => {
        if (!current) return;
        made = URL.createObjectURL(blob);
        setUrl(made);
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [ref, name, email, phone, people]);

  return (
    <div>
      <span ref={probe} aria-hidden="true" className="sr-only font-display">
        Ticket
      </span>
      {/* A picture, not the canvas, so a long press can save it where downloads are blocked (e.g.
          the browsers inside Facebook and Instagram). */}
      <div className="aspect-[2080/800] w-full">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- made in the browser; nothing to optimise
          <img src={url} alt={`Family ticket ${ref} for ${name}: admits ${familyMembers(people)}`} width={template.width} height={template.height} className="h-auto w-full rounded-[1.45%/3.75%] shadow-[0_18px_30px_-12px_rgb(21_25_54_/_0.5)]" />
        ) : (
          <p className="grid size-full place-items-center rounded-2xl bg-primary/[0.06] px-4 text-center text-[13px] text-primary/65">
            {failed ? "The ticket couldn't be drawn. Your registration is saved: keep your registration number." : "Preparing your ticket…"}
          </p>
        )}
      </div>
      {url && (
        <a
          href={url}
          download={`dar-e-nijaat-family-ticket-${ref}.jpg`}
          className={`mt-5 flex h-13 w-full items-center justify-center rounded-full bg-brand-gradient px-6 text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_rgb(201_29_76_/_0.8)] sm:w-fit ${sheen}`}
        >
          ↓ Download ticket
        </a>
      )}
    </div>
  );
}
