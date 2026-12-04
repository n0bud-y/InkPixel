"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useState, useSyncExternalStore, type ReactNode } from "react";
import { addAdmin, changePassword, createLink, login, type FormState } from "@/app/admin/actions";

// The admin dashboard's interactive pieces (client components).

export const inputClass =
  "mt-1.5 block w-full rounded-xl border border-primary/15 bg-white px-4 py-2.5 text-[15px] text-primary outline-none transition placeholder:text-primary/35 hover:border-primary/30 focus:border-crimson/70 focus:ring-4 focus:ring-crimson/10";
export const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-gradient-reverse px-6 text-[14px] font-semibold text-white shadow-[0_12px_26px_-12px_rgb(201_29_76_/_0.8)] transition hover:-translate-y-px hover:brightness-110 disabled:opacity-60";

const noop = () => () => {};

/** The site's address in this browser, with the base path (the cPanel demo's sub-folder): the
 *  page's address minus the route Next.js sees. Empty on the server. */
export function useSiteBase() {
  const pathname = usePathname();
  return useSyncExternalStore(
    noop,
    () => {
      const path = window.location.pathname.replace(/\/$/, "");
      const base = path.endsWith(pathname) ? path.slice(0, path.length - pathname.length) : "";
      return `${window.location.origin}${base}`;
    },
    () => "",
  );
}

export function useEntryUrl(token: string) {
  return `${useSiteBase()}/entry/${token}`;
}

export function CopyButton({ text, label = "Copy link", className = "" }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        });
      }}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition ${
        copied ? "border-emerald-500/40 bg-emerald-50 text-emerald-700" : "border-primary/15 bg-white text-primary/75 hover:border-crimson/40 hover:text-crimson"
      } ${className}`}
    >
      {copied ? "✓ Copied" : label}
    </button>
  );
}

/** A form link's full address with its Copy and Open buttons. */
export function EntryLink({ token, compact = false }: { token: string; compact?: boolean }) {
  const url = useEntryUrl(token);
  return (
    <div className={`flex min-w-0 items-center gap-2 ${compact ? "" : "flex-wrap"}`}>
      <code className="min-w-0 truncate rounded-lg bg-primary/[0.04] px-2.5 py-1.5 font-mono text-[12px] text-primary/70" title={url}>
        {url}
      </code>
      <CopyButton text={url} label="Copy" />
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-[13px] font-medium text-primary/55 hover:text-crimson">
        Open ↗
      </a>
    </div>
  );
}

/** A submit button that asks first. */
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center rounded-full border border-primary/15 bg-white px-5 text-[14px] font-medium text-primary/80 transition hover:border-primary/35">
      Print
    </button>
  );
}

function Message({ state }: { state: FormState }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <p role={state.error ? "alert" : "status"} className={`rounded-xl px-4 py-2.5 text-[14px] ${state.error ? "bg-crimson/[0.07] text-crimson" : "bg-emerald-50 text-emerald-700"}`}>
      {state.error ?? state.ok}
    </p>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <label className="block">
        <span className="text-[13px] font-semibold text-primary/80">Email</span>
        <input name="email" type="email" autoComplete="username" required className={inputClass} />
      </label>
      <label className="block">
        <span className="text-[13px] font-semibold text-primary/80">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </label>
      <Message state={state} />
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function LinkGenerator() {
  const [state, action, pending] = useActionState(createLink, null);
  return (
    <div>
      <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="block flex-1">
          <span className="text-[13px] font-semibold text-primary/80">Who is this link for?</span>
          <input name="label" required maxLength={120} placeholder="Client's name, or a note (e.g. Ali Khan – 2 GSDs)" className={inputClass} />
        </label>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Generating…" : "+ Generate link"}
        </button>
      </form>
      {state?.error && <p className="mt-3 text-[14px] text-crimson">{state.error}</p>}
      {state?.token && (
        <div className="mt-4 rounded-2xl border border-coral/30 bg-coral/[0.05] p-4 motion-safe:animate-pop-in">
          <p className="text-[13px] font-semibold text-primary">New link ready: copy it and send it to your client.</p>
          <div className="mt-2">
            <EntryLink token={state.token} />
          </div>
        </div>
      )}
    </div>
  );
}

export function AddAdminForm() {
  const [state, action, pending] = useActionState(addAdmin, null);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">Name</span>
          <input name="name" required className={inputClass} />
        </label>
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">Email</span>
          <input name="email" type="email" required className={inputClass} />
        </label>
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">Password (8+ characters)</span>
          <input name="password" type="password" minLength={8} autoComplete="new-password" required className={inputClass} />
        </label>
      </div>
      <Message state={state} />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Adding…" : "+ Add admin"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">Current password</span>
          <input name="current" type="password" autoComplete="current-password" required className={inputClass} />
        </label>
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">New password</span>
          <input name="next" type="password" minLength={8} autoComplete="new-password" required className={inputClass} />
        </label>
        <label className="block">
          <span className="text-[13px] font-semibold text-primary/80">Repeat new password</span>
          <input name="confirm" type="password" minLength={8} autoComplete="new-password" required className={inputClass} />
        </label>
      </div>
      <Message state={state} />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

/** The sidebar's links, with the current page highlighted. */
export function AdminNav({ items }: { items: { href: string; label: string; count?: number }[] }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-[14px] font-medium transition ${
              active ? "bg-brand-gradient text-white shadow-[0_10px_24px_-12px_rgb(201_29_76_/_0.9)]" : "text-light/70 hover:bg-white/[0.06] hover:text-light"
            }`}
          >
            {item.label}
            {item.count !== undefined && (
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${active ? "bg-white/20" : "bg-white/[0.08] text-light/70"}`}>{item.count}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
