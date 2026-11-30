"use client";

import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { inputClass, primaryButton, useEntryUrl, useSiteBase } from "@/components/admin/client";

// The dashboard's QR codes (30 Nov 2026): drawn in the browser with the `qrcode` package and
// downloaded as PNG (for WhatsApp, print) or SVG (sharp at any size, for designers).
// - QrGenerator: the QR codes page, for any link or text.
// - LinkQrButton: a form link's QR code, in a popup.

const colours = [
  { id: "navy", label: "Navy", dark: "#151936" },
  { id: "black", label: "Black", dark: "#000000" },
  { id: "crimson", label: "Crimson", dark: "#c91d4c" },
] as const;
const sizes = [512, 1024, 2048] as const;

type Options = { dark: string; size: number };

function useQr(text: string, { dark }: Options) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let current = true;
    if (!text) {
      Promise.resolve().then(() => current && setSvg(""));
      return;
    }
    QRCode.toString(text, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark, light: "#ffffff" } })
      .then((result) => current && setSvg(result))
      .catch(() => current && setSvg(""));
    return () => {
      current = false;
    };
  }, [text, dark]);
  return svg;
}

function download(href: string, name: string) {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = name;
  anchor.click();
}

const fileName = (name: string) => `qr-${name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 40) || "code"}`;

function QrPreview({ text, name, options }: { text: string; name: string; options: Options }) {
  const svg = useQr(text, options);
  const savePng = async () => {
    const url = await QRCode.toDataURL(text, { width: options.size, margin: 2, errorCorrectionLevel: "M", color: { dark: options.dark, light: "#ffffff" } });
    download(url, `${fileName(name)}.png`);
  };
  const saveSvg = () => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    download(url, `${fileName(name)}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid size-64 place-items-center rounded-3xl bg-white p-3 shadow-[0_20px_45px_-28px_rgb(21_25_54_/_0.6)] ring-1 ring-primary/10 sm:size-72">
        {svg ? (
          // The SVG is made by the qrcode package from the text (no markup from the text itself).
          <div className="size-full [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <p className="px-6 text-center text-[13px] text-primary/45">Type a link or text to see its QR code.</p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" disabled={!svg} onClick={() => void savePng()} className={primaryButton}>
          ↓ Download PNG
        </button>
        <button
          type="button"
          disabled={!svg}
          onClick={saveSvg}
          className="inline-flex h-11 items-center rounded-full border border-primary/15 bg-white px-5 text-[14px] font-medium text-primary/80 transition hover:border-primary/35 disabled:opacity-50"
        >
          ↓ SVG
        </button>
      </div>
    </div>
  );
}

function Settings({ options, onChange }: { options: Options; onChange: (options: Options) => void }) {
  const chip = "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition";
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[13px] font-semibold text-primary/80">Colour</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {colours.map((colour) => (
            <button
              key={colour.id}
              type="button"
              aria-pressed={options.dark === colour.dark}
              onClick={() => onChange({ ...options, dark: colour.dark })}
              className={`${chip} inline-flex items-center gap-2 ${options.dark === colour.dark ? "border-crimson bg-crimson/[0.06] text-crimson" : "border-primary/15 bg-white text-primary/70 hover:border-primary/35"}`}
            >
              <span className="size-3.5 rounded-full" style={{ background: colour.dark }} />
              {colour.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-[13px] font-semibold text-primary/80">PNG size</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={options.size === size}
              onClick={() => onChange({ ...options, size })}
              className={`${chip} ${options.size === size ? "border-crimson bg-crimson/[0.06] text-crimson" : "border-primary/15 bg-white text-primary/70 hover:border-primary/35"}`}
            >
              {size} px{size === 1024 ? " · print" : size === 512 ? " · phone" : " · poster"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The QR codes page: any link or text. */
export function QrGenerator({ presets }: { presets: { label: string; value: string }[] }) {
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [options, setOptions] = useState<Options>({ dark: colours[0].dark, size: 1024 });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-start">
      <div className="space-y-5">
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">Link or text</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value.slice(0, 1500))}
            rows={3}
            placeholder="https://… , a phone number, a WhatsApp link, any text"
            className={`${inputClass} resize-none`}
          />
        </label>
        {presets.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] text-primary/50">Quick fill:</span>
            {presets.map((preset) => (
              <PresetButton key={preset.label} preset={preset} onPick={(value) => {
                setText(value);
                setName(preset.label);
              }} />
            ))}
          </div>
        )}
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">File name (optional)</span>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. dog-show-poster" className={inputClass} />
        </label>
        <Settings options={options} onChange={setOptions} />
      </div>
      <QrPreview text={text.trim()} name={name || text} options={options} />
    </div>
  );
}

/** A preset whose value is a path on this site (made into a full address here) or a full value. */
function PresetButton({ preset, onPick }: { preset: { label: string; value: string }; onPick: (value: string) => void }) {
  const base = useSiteBase();
  return (
    <button
      type="button"
      onClick={() => onPick(preset.value.startsWith("/") ? `${base}${preset.value}` : preset.value)}
      className="rounded-full border border-primary/15 bg-white px-3 py-1 text-[12px] font-medium text-primary/70 transition hover:border-crimson/40 hover:text-crimson"
    >
      {preset.label}
    </button>
  );
}

/** A form link's QR code, in a popup. */
export function LinkQrButton({ token, label }: { token: string; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<Options>({ dark: colours[0].dark, size: 1024 });
  const url = useEntryUrl(token);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
        className="inline-flex h-9 items-center rounded-full border border-primary/15 bg-white px-3.5 text-[13px] font-medium text-primary/75 transition hover:border-crimson/40 hover:text-crimson"
      >
        QR
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        className="m-auto w-[min(34rem,calc(100vw-1.5rem))] rounded-[1.75rem] bg-light p-0 text-primary shadow-[0_40px_120px_-30px_rgb(10_12_30_/_0.8)] backdrop:bg-primary/70 backdrop:backdrop-blur-sm motion-safe:open:animate-pop-in"
      >
        <div className="flex items-start justify-between gap-4 border-b border-primary/10 px-6 py-5">
          <div className="min-w-0">
            <p className="font-mono text-[11px] tracking-[0.18em] text-crimson uppercase">Form link QR code</p>
            <h2 className="mt-1 truncate font-display text-[1.25rem] font-semibold">{label}</h2>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/15 text-primary/70 hover:text-primary">
            ✕
          </button>
        </div>
        <div className="space-y-6 px-6 py-6">
          {open && <QrPreview text={url} name={label} options={options} />}
          <Settings options={options} onChange={setOptions} />
        </div>
      </dialog>
    </>
  );
}
