import { at, Bar, Canvas, delay, Glass, LineIcon, Paper, Toast } from "../../parts";

// Social Media Post Design: three post designs fanned out in one brand style (an offer, a launch,
// and a quote), the sizes they're made in, a month's content calendar, and a "12 posts
// scheduled" toast.

// The calendar's days with a post (of 28).
const postDays = new Set([1, 3, 6, 8, 10, 13, 15, 17, 20, 22, 24, 27]);

function PostHeader() {
  return (
    <div className="flex items-center gap-[1cqw]">
      <span className="size-[3.2cqw] rounded-full bg-brand-gradient-reverse" />
      <div className="flex-1 space-y-[0.5cqw]">
        <Bar className="h-[1cqw] w-3/5 bg-primary/70" />
        <Bar className="h-[0.8cqw] w-2/5 bg-primary/20" />
      </div>
    </div>
  );
}

export function SocialPostDesignScene() {
  return (
    <Canvas>
      {/* The posts. */}
      <Paper style={{ ...at(10, 80, 190), ...delay(-1.4) }} className="-rotate-[7deg] p-[1.4cqw] motion-safe:animate-drift">
        <PostHeader />
        <div className="relative mt-[1.2cqw] grid aspect-square place-items-center overflow-hidden rounded-[1.2cqw] bg-primary">
          <span className="absolute -top-[4cqw] -left-[4cqw] size-[16cqw] rounded-full bg-crimson/60 blur-[1.5cqw]" />
          <span className="relative text-center font-display leading-none font-semibold text-white">
            <span className="block text-[2cqw] tracking-[0.2em] text-coral uppercase">Flash</span>
            <span className="mt-[0.6cqw] block text-[5cqw]">Sale</span>
          </span>
        </div>
      </Paper>
      <Paper style={{ ...at(390, 80, 190), ...delay(-2.6) }} className="rotate-[7deg] p-[1.4cqw] motion-safe:animate-drift">
        <PostHeader />
        <div className="mt-[1.2cqw] flex aspect-square flex-col justify-center gap-[1cqw] rounded-[1.2cqw] bg-[#ffd9cf] p-[2cqw]">
          <span className="font-display text-[5cqw] leading-none text-crimson">“</span>
          <Bar className="h-[1.4cqw] w-full bg-primary/75" />
          <Bar className="h-[1.4cqw] w-4/5 bg-primary/75" />
          <Bar className="h-[1cqw] w-1/2 bg-primary/35" />
        </div>
      </Paper>
      <Paper style={at(185, 30, 230)} className="z-10 p-[1.6cqw] motion-safe:animate-drift">
        <PostHeader />
        <div className="relative mt-[1.4cqw] aspect-square overflow-hidden rounded-[1.4cqw] bg-brand-gradient">
          <span className="absolute -right-[5cqw] -bottom-[5cqw] size-[22cqw] rounded-full bg-white/15" />
          <span className="absolute top-[2.4cqw] left-[2.4cqw] font-display text-[4.6cqw] leading-[1.05] font-semibold text-white">
            Fresh
            <br />
            Drop
          </span>
          <span className="absolute bottom-[2.4cqw] left-[2.4cqw] rounded-full bg-white px-[1.6cqw] py-[0.6cqw] text-[1.5cqw] font-semibold text-crimson">
            Shop now
          </span>
        </div>
        <div className="mt-[1.4cqw] flex gap-[2cqw]">
          <LineIcon className="size-[2.8cqw] fill-crimson text-crimson">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
          </LineIcon>
          <LineIcon className="size-[2.8cqw] text-primary/55">
            <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z" />
          </LineIcon>
          <LineIcon className="size-[2.8cqw] text-primary/55">
            <path d="M4 12v7h16v-7M12 4v11M7.5 8.5 12 4l4.5 4.5" />
          </LineIcon>
        </div>
      </Paper>

      {/* The sizes. */}
      <Glass style={{ ...at(40, 345, 270), ...delay(-0.6) }} className="p-[2cqw] motion-safe:animate-drift">
        <span className="text-[1.6cqw] font-semibold text-white">Sizes</span>
        <div className="mt-[1.2cqw] flex items-end gap-[1.6cqw]">
          {[
            { label: "Feed", shape: "aspect-square w-[5cqw]" },
            { label: "Portrait", shape: "aspect-[4/5] w-[5cqw]" },
            { label: "Story", shape: "aspect-[9/16] w-[4.6cqw]" },
          ].map(({ label, shape }) => (
            <span key={label} className="flex flex-col items-center gap-[0.8cqw]">
              <span className={`${shape} rounded-[0.6cqw] border-[0.3cqw] border-coral bg-coral/15`} />
              <span className="text-[1.3cqw] text-light/60">{label}</span>
            </span>
          ))}
        </div>
      </Glass>

      {/* The calendar. */}
      <Paper style={{ ...at(360, 320, 220), ...delay(-3.2) }} className="p-[2cqw] motion-safe:animate-drift">
        <span className="text-[1.6cqw] font-semibold">Content calendar</span>
        <div className="mt-[1.2cqw] grid grid-cols-7 gap-[0.6cqw]">
          {Array.from({ length: 28 }, (_, index) => (
            <span
              key={index}
              className={`grid aspect-square place-items-center rounded-[0.5cqw] ${postDays.has(index + 1) ? "bg-brand-gradient" : "bg-primary/[0.06]"}`}
            />
          ))}
        </div>
      </Paper>

      <Toast label="12 posts scheduled" detail="This month" style={at(150, 455)} wait={-1.8}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
      </Toast>
    </Canvas>
  );
}
