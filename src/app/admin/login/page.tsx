import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import logo from "@/assets/images/logo.png";
import { LoginForm } from "@/components/admin/client";
import { env } from "@/env";
import { currentAdmin, safeReturnPath } from "@/lib/admin/session";
import { read } from "@/lib/admin/store";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage(props: PageProps<"/admin/login">) {
  const next = safeReturnPath((await props.searchParams).next);
  if (await currentAdmin()) redirect(next ?? "/admin");
  const { admins } = await read();
  const notSetUp = admins.length === 0 && !(env.ADMIN_EMAIL && env.ADMIN_PASSWORD);

  return (
    <div className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-primary bg-grid px-5 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 -z-10 size-[40rem] -translate-x-1/2 rounded-full bg-crimson/25 blur-[140px]" />
      <div className="w-full max-w-md motion-safe:animate-rise">
        <Image src={logo} alt="Ink Pixel Studios" className="mx-auto h-10 w-auto" priority />
        <div className="mt-8 rounded-[1.75rem] bg-light p-7 text-primary shadow-[0_40px_120px_-30px_rgb(0_0_0_/_0.7)] sm:p-9">
          <p className="font-mono text-[11px] tracking-[0.18em] text-crimson uppercase">Admin dashboard</p>
          <h1 className="mt-1 font-display text-[1.75rem] leading-tight font-semibold">Sign in</h1>
          {notSetUp ? (
            <p className="mt-5 rounded-xl bg-crimson/[0.07] px-4 py-3 text-[14px] leading-relaxed text-crimson">
              No admin yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in the server&apos;s environment (.env.local), restart the site, and sign in
              with them.
            </p>
          ) : (
            <div className="mt-6">
              <LoginForm next={next ?? undefined} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
