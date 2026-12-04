"use client";

import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { primaryButton, useSiteBase } from "@/components/admin/client";

// A lead's exhibitor entry pass as an image (4 Dec 2026): the club's pass design
// (public/images/dog-show-pass.jpg, 1700×724) with the lead's details written on its white lines,
// and a ticket stub on the right with the QR code (opens the lead in the dashboard, for staff at
// the gate). Drawn in the browser on a canvas and downloaded as a PNG.

const TEMPLATE = { src: "/images/dog-show-pass.jpg", width: 1700, height: 724 };
const STUB = 380;
const WIDTH = TEMPLATE.width + STUB;

const navy = "#0e1331";
const gold = "#f2c230";
const red = "#e3173e";

// The template's white lines (measured on the image): left, right, top, bottom.
const lines = {
  passNo: [813, 1528, 32, 64],
  dogName: [707, 1623, 511, 538],
  breed: [707, 1623, 549, 578],
  showClass: [707, 1623, 592, 621],
  owner: [792, 1623, 635, 668],
} as const;

export type PassDetails = { passNo: string; dogName: string; breed: string; showClass: string; owner: string };

/** Writes `text` in the middle of a line, as big as fits (down to 15px, then cut short with …). */
function fill(context: CanvasRenderingContext2D, family: string, text: string, [left, right, top, bottom]: readonly number[], size: number) {
  const width = right - left - 28;
  let px = size;
  context.font = `700 ${px}px ${family}`;
  while (context.measureText(text).width > width && px > 15) context.font = `700 ${--px}px ${family}`;
  let shown = text;
  while (shown.length > 1 && context.measureText(shown).width > width) shown = `${shown.slice(0, -2)}…`;
  context.fillStyle = navy;
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.fillText(shown, left + 14, (top + bottom) / 2 + 1);
}

function drawQr(context: CanvasRenderingContext2D, text: string, x: number, y: number, size: number) {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const quiet = 2;
  const cell = size / (modules.size + quiet * 2);
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.roundRect(x - 10, y - 10, size + 20, size + 20, 18);
  context.fill();
  context.fillStyle = navy;
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) context.fillRect(x + (col + quiet) * cell, y + (row + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
}

function drawStub(context: CanvasRenderingContext2D, family: string, passNo: string, url: string) {
  const left = TEMPLATE.width;
  const middle = left + STUB / 2;
  context.fillStyle = navy;
  context.fillRect(left, 0, STUB, TEMPLATE.height);
  // Gold frame, like the template's, and the dashed tear line.
  context.strokeStyle = gold;
  context.lineWidth = 4;
  context.strokeRect(left + 12, 12, STUB - 24, TEMPLATE.height - 24);
  context.setLineDash([14, 10]);
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(left + 2, 0);
  context.lineTo(left + 2, TEMPLATE.height);
  context.stroke();
  context.setLineDash([]);

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = gold;
  context.font = `700 30px ${family}`;
  context.fillText("SCAN AT ENTRY", middle, 74);

  drawQr(context, url, middle - 135, 120, 270);

  context.fillStyle = red;
  context.font = `800 30px ${family}`;
  context.fillText("PASS NO.", middle, 470);
  context.fillStyle = "#ffffff";
  context.font = `800 76px ${family}`;
  context.fillText(passNo, middle, 540);
  context.fillStyle = gold;
  context.font = `700 22px ${family}`;
  context.fillText("EXHIBITOR ENTRY PASS", middle, 640);
}

/** The pass, with a preview and a Download button (dashboard lead page, and the client's thank-you
 *  screen with `center`). */
export function PassImage({ leadId, details, fileName, center = false }: { leadId: string; details: PassDetails; fileName: string; center?: boolean }) {
  const base = useSiteBase();
  const canvas = useRef<HTMLCanvasElement>(null);
  const fontProbe = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"drawing" | "ready" | "failed">("drawing");
  const { passNo, dogName, breed, showClass, owner } = details;

  useEffect(() => {
    if (!base || !canvas.current || !fontProbe.current) return;
    let current = true;
    const target = canvas.current;
    const family = getComputedStyle(fontProbe.current).fontFamily;

    (async () => {
      const image = new Image();
      image.src = `${base}${TEMPLATE.src}`;
      await Promise.all([image.decode(), document.fonts.load(`700 30px ${family}`), document.fonts.load(`800 30px ${family}`)]);
      if (!current) return;
      const context = target.getContext("2d");
      if (!context) throw new Error("No canvas");
      context.drawImage(image, 0, 0, TEMPLATE.width, TEMPLATE.height);
      fill(context, family, passNo, lines.passNo, 28);
      fill(context, family, dogName, lines.dogName, 24);
      fill(context, family, breed, lines.breed, 24);
      fill(context, family, showClass, lines.showClass, 24);
      fill(context, family, owner, lines.owner, 24);
      drawStub(context, family, passNo, `${base}/admin/leads/${encodeURIComponent(leadId)}`);
      setState("ready");
    })().catch(() => current && setState("failed"));

    return () => {
      current = false;
    };
  }, [base, leadId, passNo, dogName, breed, showClass, owner]);

  const download = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${fileName}.png`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <div className="space-y-4">
      <span ref={fontProbe} aria-hidden="true" className="sr-only font-display">
        Pass
      </span>
      <canvas
        ref={canvas}
        width={WIDTH}
        height={TEMPLATE.height}
        role="img"
        aria-label={`Entry pass ${passNo} for ${dogName}`}
        className={`block h-auto w-full rounded-2xl bg-primary shadow-[0_20px_45px_-28px_rgb(21_25_54_/_0.6)] ${state === "ready" ? "" : "opacity-40"}`}
      />
      <div className={`flex flex-wrap items-center gap-3 ${center ? "justify-center" : ""}`}>
        <button type="button" disabled={state !== "ready"} onClick={download} className={primaryButton}>
          ↓ Download pass (PNG)
        </button>
        {state === "drawing" && <span className="text-[13px] text-primary/50">Preparing the pass…</span>}
        {state === "failed" && <span className="w-full text-[13px] text-crimson">The pass couldn&apos;t be drawn. Reload the page to try again.</span>}
      </div>
    </div>
  );
}
