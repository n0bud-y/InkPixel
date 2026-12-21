import { at, Bar, Canvas, delay, Glass, IconBadge, LineIcon, Paper, Toast, WindowDots } from "./parts";

// Design: a design tool with a logo mark drawing in on its artboard and the brand's colours, a
// video clip with its timeline filling, a social post, a 3D cube, and a "Render complete" toast.

// The mark, on a 100 × 100 grid: a drop.
const mark = "M50 10 C50 10 80 44 80 62 A30 30 0 0 1 20 62 C20 44 50 10 50 10 Z";

export function DesignScene() {
  return (
    <Canvas>
      {/* The design tool. */}
      <Glass style={at(0, 50, 360, 300)} className="overflow-hidden motion-safe:animate-drift">
        <div className="flex items-center gap-[1.6cqw] border-b border-white/10 px-[2cqw] py-[1.3cqw]">
          <WindowDots />
          <span className="text-[1.6cqw] text-light/55">brand-identity.design</span>
        </div>
        <div className="flex h-[calc(100%-4.6cqw)]">
          <div className="flex flex-col items-center gap-[2cqw] border-r border-white/10 px-[1.5cqw] py-[2.2cqw] text-light/55">
            <LineIcon className="size-[2.6cqw] text-coral">
              <path d="m4 4 7 17 2.5-7.5L21 11Z" />
            </LineIcon>
            <LineIcon className="size-[2.6cqw]">
              <path d="M12 19l7-7 3 3-7 7-3-3ZM18 13l-1.5-7.5L2 2l3.5 14.5L13 18ZM2 2l7.6 7.6" />
            </LineIcon>
            <LineIcon className="size-[2.6cqw]">
              <rect x="4" y="4" width="16" height="16" rx="2" />
            </LineIcon>
            <LineIcon className="size-[2.6cqw]">
              <path d="M5 6h14M12 6v13M9 19h6" />
            </LineIcon>
          </div>
          <div className="relative m-[2cqw] grid flex-1 place-items-center rounded-[1.6cqw] bg-white bg-[radial-gradient(circle,rgb(21_25_54_/_0.08)_1px,transparent_1px)] bg-[size:2.6cqw_2.6cqw]">
            <svg viewBox="0 0 100 100" className="size-[19cqw] overflow-visible">
              <defs>
                <linearGradient id="ds-mark" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#fa6143" />
                  <stop offset="1" stopColor="#c91d4c" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="62" r="30" fill="none" stroke="#c91d4c" strokeOpacity="0.2" strokeDasharray="2 2" />
              <path d={mark} fill="url(#ds-mark)" className="motion-safe:animate-[rise_0.8s_var(--ease-out-soft)_2s_both]" />
              <circle cx="50" cy="62" r="11" fill="white" className="motion-safe:animate-[rise_0.8s_var(--ease-out-soft)_2s_both]" />
              <path
                d={mark}
                pathLength={1}
                fill="none"
                stroke="#c91d4c"
                strokeWidth="1.5"
                strokeDasharray="1"
                className="motion-safe:animate-draw"
                style={delay(0.3)}
              />
            </svg>
            <div className="absolute bottom-[1.8cqw] left-1/2 flex -translate-x-1/2 gap-[1cqw]">
              {["bg-crimson", "bg-coral", "bg-primary", "bg-[#ffd9cf]"].map((swatch, index) => (
                <span
                  key={swatch}
                  className={`size-[3.4cqw] rounded-full ring-[0.4cqw] ring-white shadow-[0_0.6cqw_1.2cqw_-0.4cqw_rgb(0_0_0_/_0.4)] ${swatch} motion-safe:animate-[rise_0.5s_var(--ease-out-soft)_both]`}
                  style={delay(2.4 + index * 0.15)}
                />
              ))}
            </div>
          </div>
        </div>
      </Glass>

      {/* A video clip and its timeline. */}
      <Paper style={{ ...at(320, 10, 270), ...delay(-1.8) }} className="p-[1.6cqw] motion-safe:animate-drift">
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-[1.4cqw] bg-linear-to-br from-[#2a2f63] to-primary">
          <span className="absolute -top-[3cqw] -right-[2cqw] size-[13cqw] rounded-full bg-coral/70 blur-[2cqw]" />
          <span className="absolute -bottom-[4cqw] -left-[2cqw] size-[12cqw] rounded-full bg-crimson/70 blur-[2cqw]" />
          <span className="relative grid size-[6cqw] place-items-center rounded-full bg-white/90 text-crimson">
            <LineIcon className="size-[2.8cqw] fill-current">
              <path d="M8 5v14l11-7Z" />
            </LineIcon>
          </span>
        </div>
        <div className="mt-[1.4cqw] space-y-[0.8cqw]">
          <div className="flex h-[2.2cqw] gap-[0.5cqw]">
            <span className="w-2/5 rounded-[0.6cqw] bg-crimson/80" />
            <span className="w-1/4 rounded-[0.6cqw] bg-coral/80" />
            <span className="flex-1 rounded-[0.6cqw] bg-primary/70" />
          </div>
          <div className="relative h-[1cqw] overflow-hidden rounded-full bg-primary/10">
            <span className="absolute inset-0 rounded-full bg-brand-gradient motion-safe:animate-[type_5s_linear_infinite]" />
          </div>
        </div>
      </Paper>

      {/* A social post. */}
      <Paper style={{ ...at(385, 235, 195), ...delay(-3.2) }} className="p-[1.6cqw] motion-safe:animate-drift">
        <div className="flex items-center gap-[1.2cqw]">
          <span className="size-[3.8cqw] rounded-full bg-brand-gradient-reverse" />
          <div className="flex-1 space-y-[0.6cqw]">
            <Bar className="w-3/5 bg-primary/70" />
            <Bar className="h-[0.9cqw] w-2/5 bg-primary/20" />
          </div>
        </div>
        <div className="relative mt-[1.4cqw] aspect-square overflow-hidden rounded-[1.4cqw] bg-brand-gradient">
          <span className="absolute -right-[4cqw] -bottom-[4cqw] size-[18cqw] rounded-full bg-white/15" />
          <span className="absolute top-[2cqw] left-[2cqw] font-display text-[3.6cqw] leading-[1.05] font-semibold text-white">
            New
            <br />
            Season
          </span>
        </div>
        <div className="mt-[1.4cqw] flex gap-[2cqw]">
          <LineIcon className="size-[2.6cqw] fill-crimson text-crimson">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
          </LineIcon>
          <LineIcon className="size-[2.6cqw] text-primary/55">
            <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z" />
          </LineIcon>
        </div>
      </Paper>

      {/* A 3D cube. */}
      <Glass style={{ ...at(215, 345, 130), ...delay(-2.4) }} className="grid aspect-square place-items-center motion-safe:animate-drift">
        <svg viewBox="0 0 100 100" className="size-3/5">
          <path d="M50 10 85 30 50 50 15 30Z" fill="#fa6143" />
          <path d="M15 30 50 50v40L15 70Z" fill="#c91d4c" />
          <path d="M85 30 50 50v40l35-20Z" fill="#7a1430" />
        </svg>
      </Glass>

      {/* "Render complete". */}
      <Toast label="Render complete" detail="Brand film · 4K" style={at(0, 395)} wait={-1}>
        <path d="M20 6 9 17l-5-5" />
      </Toast>

      <IconBadge style={at(545, 200, 48)} wait={-2.8}>
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
      </IconBadge>
    </Canvas>
  );
}
