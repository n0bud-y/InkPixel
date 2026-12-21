import { at, Canvas, delay, Glass, Paper, Toast } from "../../parts";

// 3D Animation: a viewport with a shaded cube over a perspective grid, its orbit path and axis
// gizmo, a render panel with its progress running, material spheres, and a "Render complete"
// toast.

// The floor grid's lines, on a 400 × 300 viewport: receding lines to a vanishing point and
// horizontal lines closer together toward the horizon.
const vanishing = { x: 200, y: 120 };
const receding = [-260, -160, -80, 0, 80, 160, 260, 360, 460, 560, 660];
const horizontals = [140, 160, 190, 230, 290];

const materials: { name: string; tint: string }[] = [
  { name: "Gloss", tint: "radial-gradient(circle at 35% 30%, #fff 0, #fa6143 22%, #7a1430 100%)" },
  { name: "Metal", tint: "radial-gradient(circle at 35% 30%, #fff 0, #b8bccf 25%, #2a2f63 100%)" },
  { name: "Matte", tint: "radial-gradient(circle at 35% 30%, #ffd9cf 0, #c91d4c 60%, #4a0d1f 100%)" },
];

export function ThreeDAnimationScene() {
  return (
    <Canvas>
      {/* The viewport. */}
      <Glass style={at(0, 30, 390)} className="overflow-hidden motion-safe:animate-drift">
        <div className="flex items-center justify-between border-b border-white/10 px-[2cqw] py-[1.3cqw] text-[1.5cqw] text-light/55">
          <span>Viewport · Perspective</span>
          <span className="font-mono">Frame 142</span>
        </div>
        <svg viewBox="0 0 400 300" className="block h-auto w-full">
          {receding.map((x) => (
            <line key={x} x1={vanishing.x} y1={vanishing.y} x2={x - 130} y2="300" stroke="white" strokeOpacity="0.08" />
          ))}
          {horizontals.map((y) => (
            <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="white" strokeOpacity="0.08" />
          ))}
          {/* The orbit path. */}
          <ellipse
            cx="200"
            cy="175"
            rx="150"
            ry="42"
            pathLength={1}
            fill="none"
            stroke="#fa6143"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeDasharray="0.02 0.02"
            className="motion-safe:animate-[dash-travel_6s_linear_infinite]"
          />
          {/* The cube. */}
          <g className="motion-safe:animate-[float_2.4s_ease-in-out_infinite_alternate]">
            <path d="M200 70 255 100 200 130 145 100Z" fill="#fa6143" />
            <path d="M145 100 200 130v65l-55-30Z" fill="#c91d4c" />
            <path d="M255 100 200 130v65l55-30Z" fill="#7a1430" />
            <path d="M200 70 255 100v65l-55 30-55-30v-65ZM145 100l55 30 55-30M200 130v65" fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="1" />
          </g>
          {/* The axis gizmo. */}
          <g transform="translate(34 262)" strokeWidth="2.5" strokeLinecap="round">
            <line x1="0" y1="0" x2="22" y2="0" stroke="#fa6143" />
            <line x1="0" y1="0" x2="0" y2="-22" stroke="#7ee0a1" />
            <line x1="0" y1="0" x2="-12" y2="12" stroke="#7aa7ff" />
          </g>
        </svg>
      </Glass>

      {/* The render. */}
      <Paper style={{ ...at(380, 50, 200), ...delay(-2) }} className="p-[2cqw] motion-safe:animate-drift">
        <div className="flex items-center justify-between">
          <span className="text-[1.8cqw] font-semibold">Rendering</span>
          <span className="font-mono text-[1.4cqw] text-primary/50">4K</span>
        </div>
        <div className="relative mt-[1.4cqw] h-[1.4cqw] overflow-hidden rounded-full bg-primary/10">
          <span className="absolute inset-0 rounded-full bg-brand-gradient motion-safe:animate-[type_6s_linear_infinite]" />
        </div>
        <div className="mt-[1.6cqw] grid grid-cols-3 gap-[0.8cqw]">
          {["from-[#fa6143] to-[#7a1430]", "from-[#2a2f63] to-[#151936]", "from-[#c91d4c] to-[#fa6143]"].map((tint, index) => (
            <span
              key={tint}
              className={`aspect-square rounded-[0.8cqw] bg-linear-to-br ${tint} motion-safe:animate-[rise_0.5s_var(--ease-out-soft)_both]`}
              style={delay(0.6 + index * 0.2)}
            />
          ))}
        </div>
      </Paper>

      {/* Materials. */}
      <Glass style={{ ...at(395, 250, 185), ...delay(-3.4) }} className="p-[2cqw] motion-safe:animate-drift">
        <span className="text-[1.7cqw] font-semibold text-white">Materials</span>
        <div className="mt-[1.4cqw] flex justify-between">
          {materials.map(({ name, tint }) => (
            <span key={name} className="flex flex-col items-center gap-[0.8cqw]">
              <span className="size-[6cqw] rounded-full shadow-[0_1cqw_2cqw_-0.6cqw_rgb(0_0_0_/_0.6)]" style={{ background: tint }} />
              <span className="text-[1.3cqw] text-light/60">{name}</span>
            </span>
          ))}
        </div>
      </Glass>

      <Toast label="Render complete" detail="240 frames · 4K" style={at(20, 425)} wait={-1}>
        <path d="M20 6 9 17l-5-5" />
      </Toast>
    </Canvas>
  );
}
