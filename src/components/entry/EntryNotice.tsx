import { PassImage, type PassDetails } from "./PassImage";

export type EntryPass = { leadId: string; details: PassDetails };

// A card in place of the entry form: sent (success), or the link already used / not valid (info).
// With a pass, it shows the client's full entry pass (with its QR code) under the text, to download.
export function EntryNotice({ tone, title, text, pass }: { tone: "success" | "info"; title: string; text: string; pass?: EntryPass }) {
  return (
    <div role="status" className="rounded-[1.75rem] bg-light px-6 py-12 text-center text-primary shadow-[0_40px_120px_-30px_rgb(0_0_0_/_0.7)] motion-safe:animate-pop-in sm:px-12 sm:py-16">
      <span
        aria-hidden="true"
        className={`mx-auto grid size-18 place-items-center rounded-full text-white shadow-[0_18px_40px_-14px_rgb(201_29_76_/_0.8)] ${
          tone === "success" ? "bg-brand-gradient-reverse" : "bg-primary"
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-9 fill-none stroke-current stroke-[2.5]">
          {tone === "success" ? (
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M12 7.5v5.5M12 16.5h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      </span>
      <h2 className="mt-6 font-display text-[clamp(1.5rem,3vw,2.1rem)] leading-tight font-semibold tracking-[-0.02em]">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-primary/65">{text}</p>
      {pass && (
        <div className="mt-8">
          <p className="mb-4 font-mono text-[11px] tracking-[0.2em] text-primary/50 uppercase">Your entry pass · {pass.details.passNo}</p>
          <PassImage leadId={pass.leadId} details={pass.details} fileName={`dog-show-pass-${pass.details.passNo}`} center />
          <p className="mt-3 text-[13px] text-primary/55">Download your pass and show it at the entry gate.</p>
        </div>
      )}
    </div>
  );
}
