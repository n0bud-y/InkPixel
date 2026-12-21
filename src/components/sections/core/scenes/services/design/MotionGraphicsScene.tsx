import { at, Canvas, delay, Glass, LineIcon, Paper, Toast } from "../../parts";

// Motion Graphics: a preview stage with shapes and a title moving, a timeline with keyframes on
// its layers and a progress line running across, an easing curve drawing in, and an "Animated
// logo" toast.

// Keyframe positions (% across the track) per layer.
const layers: { name: string; keys: number[] }[] = [
  { name: "Logo", keys: [6, 38, 70] },
  { name: "Title", keys: [22, 54, 88] },
  { name: "Shape", keys: [12, 46, 80] },
];

export function MotionGraphicsScene() {
  return (
    <Canvas>
      {/* The preview. */}
      <Paper style={at(0, 30, 340)} className="p-[1.6cqw] motion-safe:animate-drift">
        <div className="relative aspect-video overflow-hidden rounded-[1.4cqw] bg-linear-to-br from-[#2a2f63] to-primary">
          <span className="absolute top-[18%] left-[12%] size-[9cqw] rounded-full bg-brand-gradient motion-safe:animate-[float_1.6s_ease-in-out_infinite_alternate]" />
          <span
            className="absolute right-[14%] bottom-[18%] size-[6cqw] rotate-45 rounded-[1cqw] border-[0.5cqw] border-coral motion-safe:animate-spin motion-safe:[animation-duration:6s]"
          />
          <span className="absolute top-[40%] left-[40%] space-y-[0.8cqw]">
            <span className="block font-display text-[4.4cqw] leading-none font-semibold text-white motion-safe:animate-[type_1.2s_steps(12,end)_0.6s_both]">
              Big Ideas
            </span>
            <span className="block h-[0.8cqw] w-[14cqw] rounded-full bg-coral motion-safe:animate-[type_0.8s_ease-out_1.4s_both]" />
          </span>
          <span className="absolute top-[1.4cqw] right-[1.6cqw] rounded-full bg-black/30 px-[1.2cqw] py-[0.4cqw] font-mono text-[1.3cqw] text-light/80">
            00:06
          </span>
        </div>
      </Paper>

      {/* The easing curve. */}
      <Paper style={{ ...at(375, 10, 205), ...delay(-2.2) }} className="p-[2cqw] motion-safe:animate-drift">
        <span className="text-[1.7cqw] font-semibold">Ease in-out</span>
        <svg viewBox="0 0 100 100" className="mt-[1.2cqw] w-full overflow-visible">
          <path d="M0 100 H100 M0 100 V0" stroke="#151936" strokeOpacity="0.15" fill="none" />
          <line x1="0" y1="100" x2="45" y2="100" stroke="#c91d4c" strokeOpacity="0.5" />
          <line x1="100" y1="0" x2="55" y2="0" stroke="#c91d4c" strokeOpacity="0.5" />
          <path
            d="M0 100 C45 100 55 0 100 0"
            pathLength={1}
            fill="none"
            stroke="#c91d4c"
            strokeWidth="3"
            strokeDasharray="1"
            className="motion-safe:animate-draw"
            style={delay(0.5)}
          />
          <circle cx="45" cy="100" r="3.5" fill="#fa6143" />
          <circle cx="55" cy="0" r="3.5" fill="#fa6143" />
        </svg>
      </Paper>

      {/* The timeline. */}
      <Glass style={{ ...at(60, 255, 480), ...delay(-1.2) }} className="p-[2.2cqw] motion-safe:animate-drift">
        <div className="flex items-center gap-[1.6cqw] text-light/70">
          <LineIcon className="size-[2.4cqw] fill-current">
            <path d="M8 5v14l11-7Z" />
          </LineIcon>
          <span className="text-[1.7cqw] font-semibold text-white">Timeline</span>
          <span className="ml-auto font-mono text-[1.4cqw]">24 fps</span>
        </div>
        <div className="relative mt-[1.6cqw] space-y-[1.2cqw]">
          {layers.map(({ name, keys }) => (
            <div key={name} className="flex items-center gap-[1.6cqw]">
              <span className="w-[8cqw] text-[1.5cqw] text-light/60">{name}</span>
              <span className="relative h-[2.6cqw] flex-1 rounded-[0.8cqw] bg-white/[0.06]">
                {keys.map((left) => (
                  <span
                    key={left}
                    className="absolute top-1/2 size-[1.5cqw] -translate-x-1/2 -translate-y-1/2 rotate-45 bg-coral"
                    style={{ left: `${left}%` }}
                  />
                ))}
              </span>
            </div>
          ))}
          {/* The progress across the tracks. */}
          <span className="absolute inset-y-0 right-0 left-[9.6cqw] overflow-hidden rounded-[0.8cqw]">
            <span className="absolute inset-0 border-r-[0.4cqw] border-crimson bg-crimson/10 motion-safe:animate-[type_4s_linear_infinite]" />
          </span>
        </div>
      </Glass>

      <Toast label="Animated logo" detail="0:06 · MP4" style={at(320, 430)} wait={-0.6}>
        <path d="M5 4l14 8-14 8Z" />
      </Toast>
    </Canvas>
  );
}
