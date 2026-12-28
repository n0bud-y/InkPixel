import Image, { type StaticImageData } from "next/image";

// Sparkles around the poster: [left %, top %, size rem, delay s].
const sparkles: [number, number, number, number][] = [
  [8, 16, 1.1, 0],
  [90, 10, 0.9, 0.8],
  [76, 2, 0.7, 1.6],
  [3, 62, 0.8, 2.2],
  [95, 48, 1, 1.1],
];

// An event banner's picture when it is a whole poster (28 Dec 2026): the dog show banner's look
// (EventBannerArt: a pulsing glow, two slowly turning rings, sparkles, floating badges) around the
// framed, slightly tilted poster. Decoration is hidden from screen readers; everything is still for
// reduced motion.
export function EventPosterArt({ image, alt, day, month, badges }: { image: StaticImageData; alt: string; day: string; month: string; badges: [string, string] }) {
  return (
    <div className="relative mx-auto w-full max-w-[34rem] py-6 motion-safe:animate-[rise_0.7s_var(--ease-out-soft)_both] motion-safe:[animation-delay:150ms]">
      {/* Glow and rings behind the poster. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 aspect-square w-[118%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(250_97_67_/_0.42),rgb(201_29_76_/_0.18)_55%,transparent)] motion-safe:animate-glow-pulse" />
        <div className="absolute top-1/2 left-1/2 aspect-square w-[108%] -translate-1/2 rounded-full border-2 border-dashed border-white/15 motion-safe:animate-[spin_60s_linear_infinite]" />
        <div className="absolute top-1/2 left-1/2 aspect-square w-[92%] -translate-1/2 rounded-full border border-coral/35 motion-safe:animate-[spin_45s_linear_infinite_reverse]">
          <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-coral shadow-[0_0_16px_4px_rgb(250_97_67_/_0.7)]" />
        </div>
        {sparkles.map(([left, top, size, delay], index) => (
          <svg
            key={index}
            viewBox="0 0 24 24"
            className="absolute fill-white motion-safe:animate-[twinkle_2.6s_ease-in-out_infinite]"
            style={{ left: `${left}%`, top: `${top}%`, width: `${size}rem`, animationDelay: `${delay}s` }}
          >
            <path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z" />
          </svg>
        ))}
      </div>

      <div className="relative mx-auto w-[78%]">
        <div className="rotate-2 motion-safe:animate-drift">
          <Image
            src={image}
            alt={alt}
            preload
            sizes="(min-width: 1024px) 27rem, 78vw"
            className="h-auto w-full rounded-[1.5rem] shadow-[0_50px_100px_-40px_rgb(0_0_0_/_0.9)] ring-1 ring-white/15"
          />
        </div>

        {/* Floating badges, clear of the poster's faces and text. */}
        <span
          aria-hidden="true"
          className="absolute -top-5 -left-7 grid w-[clamp(4rem,6vw,5.25rem)] overflow-hidden rounded-2xl bg-white text-center text-primary shadow-[0_24px_44px_-16px_rgb(0_0_0_/_0.7)] motion-safe:animate-float sm:-left-10"
        >
          <span className="bg-brand-gradient py-1 font-mono text-[12px] tracking-[0.16em] text-white uppercase">{month}</span>
          <span className="py-2 font-display text-[clamp(1.6rem,2.4vw,2.1rem)] leading-none font-semibold">{day}</span>
        </span>
        <span
          aria-hidden="true"
          className="absolute top-[41%] -right-[13%] rounded-full bg-primary/60 px-4 py-2 font-mono text-[12px] tracking-[0.16em] text-white uppercase ring-1 ring-white/25 backdrop-blur-md motion-safe:animate-float-fast"
        >
          ★ {badges[0]}
        </span>
        <span
          aria-hidden="true"
          className="absolute -bottom-4 -left-[8%] rounded-full bg-brand-gradient px-4 py-2 text-[13px] font-semibold text-white shadow-[0_16px_30px_-12px_rgb(201_29_76_/_0.9)] motion-safe:animate-float"
          style={{ animationDelay: "-1.5s" }}
        >
          {badges[1]}
        </span>
      </div>
    </div>
  );
}
