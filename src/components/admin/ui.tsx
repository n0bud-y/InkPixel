import type { ReactNode } from "react";
import type { FormLink } from "@/lib/admin/store";

// The admin dashboard's building blocks (no interaction: usable from server components).

export function PageHeader({ eyebrow, title, text, action }: { eyebrow: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] text-crimson uppercase">{eyebrow}</p>
        <h1 className="mt-1 font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
        {text && <p className="mt-1 max-w-2xl text-[14px] text-primary/60">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl bg-white p-5 shadow-[0_18px_40px_-28px_rgb(21_25_54_/_0.45)] ring-1 ring-primary/[0.06] sm:p-7 ${className}`}>
      {title && <h2 className="mb-4 font-display text-[1.15rem] font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

const statusStyles: Record<FormLink["status"], string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-500/25",
  submitted: "bg-emerald-50 text-emerald-700 ring-emerald-500/25",
  cancelled: "bg-primary/[0.05] text-primary/50 ring-primary/15",
};
const statusLabels: Record<FormLink["status"], string> = { pending: "Waiting", submitted: "Submitted", cancelled: "Cancelled" };

export function StatusBadge({ status }: { status: FormLink["status"] }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ${statusStyles[status]}`}>{statusLabels[status]}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border-2 border-dashed border-primary/10 px-5 py-10 text-center text-[14px] text-primary/55">{children}</p>;
}

/** "30 Nov 2026, 4:05 PM", in Karachi time. */
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });

export const tableClass = "w-full min-w-[40rem] text-left text-[14px] [&_td]:px-3 [&_td]:py-3 [&_th]:px-3 [&_th]:pb-3 [&_th]:font-mono [&_th]:text-[10px] [&_th]:font-normal [&_th]:tracking-[0.14em] [&_th]:text-primary/45 [&_th]:uppercase [&_tbody_tr]:border-t [&_tbody_tr]:border-primary/[0.07] [&_tbody_tr:hover]:bg-primary/[0.02]";
