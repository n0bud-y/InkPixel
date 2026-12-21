import { at, Canvas, delay, Glass, LineIcon, Paper, Toast } from "../../parts";

// Custom Logo Design: a sketch pad with pencil ideas drawing in, three concepts with the middle
// one selected, the final logo with its wordmark and colours, and a "Logo files ready" toast.

// Three marks on a 100 × 100 grid: a leaf, a drop with a hole, and a folded square.
const leaf = "M20 80 C20 40 50 15 85 15 C85 50 60 80 20 80 Z M20 80 L60 40";
const drop = "M50 12 C50 12 78 46 78 63 A28 28 0 0 1 22 63 C22 46 50 12 50 12 Z";
const fold = "M20 20 H80 V80 H20 Z M20 20 L80 80";

function Concept({ d, selected = false }: { d: string; selected?: boolean }) {
  return (
    <span
      className={`relative grid aspect-square place-items-center rounded-[1.6cqw] ${
        selected ? "bg-white ring-[0.5cqw] ring-coral" : "bg-white/[0.07]"
      }`}
    >
      <svg viewBox="0 0 100 100" className="size-3/5">
        <path d={d} fill={selected ? "url(#cl-mark)" : "none"} stroke={selected ? "none" : "white"} strokeOpacity="0.55" strokeWidth="4" />
        {selected && <circle cx="50" cy="63" r="10" fill="white" />}
      </svg>
      {selected && (
        <span className="absolute -top-[1.4cqw] -right-[1.4cqw] grid size-[3.6cqw] place-items-center rounded-full bg-brand-gradient text-white">
          <LineIcon className="size-[2.2cqw]">
            <path d="M20 6 9 17l-5-5" />
          </LineIcon>
        </span>
      )}
    </span>
  );
}

export function CustomLogoScene() {
  return (
    <Canvas>
      <svg aria-hidden="true" className="absolute size-0">
        <defs>
          <linearGradient id="cl-mark" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fa6143" />
            <stop offset="1" stopColor="#c91d4c" />
          </linearGradient>
        </defs>
      </svg>

      {/* The sketch pad. */}
      <Paper style={at(0, 40, 260, 230)} className="overflow-hidden motion-safe:animate-drift">
        <div className="flex items-center justify-between border-b border-primary/10 px-[2cqw] py-[1.3cqw] text-[1.5cqw] text-primary/50">
          <span>Sketches</span>
          <LineIcon className="size-[2.2cqw] text-crimson">
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </LineIcon>
        </div>
        <div className="grid h-[calc(100%-4.6cqw)] grid-cols-2 gap-[1.6cqw] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_2.4cqw,rgb(21_25_54_/_0.06)_2.4cqw,rgb(21_25_54_/_0.06)_calc(2.4cqw+1px))] p-[2cqw]">
          {[leaf, drop, fold, "M15 70 Q50 10 85 70 M30 70 Q50 40 70 70"].map((d, index) => (
            <svg key={index} viewBox="0 0 100 100" className="size-full">
              <path
                d={d}
                pathLength={1}
                fill="none"
                stroke="#151936"
                strokeOpacity="0.55"
                strokeWidth="2.5"
                strokeDasharray="1"
                className="motion-safe:animate-draw"
                style={delay(0.2 + index * 0.35)}
              />
            </svg>
          ))}
        </div>
      </Paper>

      {/* The concepts. */}
      <Glass style={{ ...at(170, 250, 300), ...delay(-1.6) }} className="p-[2.2cqw] motion-safe:animate-drift">
        <div className="flex items-center justify-between">
          <span className="text-[2cqw] font-semibold text-white">Concepts</span>
          <span className="rounded-full bg-white/[0.08] px-[1.4cqw] py-[0.5cqw] text-[1.4cqw] text-light/65">Round 1</span>
        </div>
        <div className="mt-[1.8cqw] grid grid-cols-3 gap-[1.6cqw]">
          <Concept d={leaf} />
          <Concept d={drop} selected />
          <Concept d={fold} />
        </div>
      </Glass>

      {/* The final logo. */}
      <Paper style={{ ...at(320, 20, 260), ...delay(-2.8) }} className="p-[2.4cqw] motion-safe:animate-drift">
        <div className="flex items-center gap-[1.8cqw]">
          <svg viewBox="0 0 100 100" className="size-[10cqw] shrink-0 motion-safe:animate-[rise_0.8s_var(--ease-out-soft)_1.6s_both]">
            <path d={drop} fill="url(#cl-mark)" />
            <circle cx="50" cy="63" r="10" fill="white" />
          </svg>
          <span>
            <span className="block font-display text-[5cqw] leading-none font-semibold tracking-[-0.04em] text-primary">lumo</span>
            <span className="mt-[0.6cqw] block font-mono text-[1.3cqw] tracking-[0.3em] text-primary/45 uppercase">Studio</span>
          </span>
        </div>
        <div className="mt-[2cqw] flex gap-[1cqw]">
          {["bg-crimson", "bg-coral", "bg-primary", "bg-[#ffd9cf]"].map((swatch) => (
            <span key={swatch} className={`h-[3cqw] flex-1 rounded-[0.8cqw] ${swatch}`} />
          ))}
        </div>
      </Paper>

      <Toast label="Logo files ready" detail="SVG · PNG · PDF" style={at(20, 420)} wait={-0.8}>
        <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
      </Toast>
    </Canvas>
  );
}
