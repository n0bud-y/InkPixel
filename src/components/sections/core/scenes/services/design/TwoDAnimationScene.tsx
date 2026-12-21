import type { ReactNode } from "react";
import { at, Bar, Canvas, delay, Glass, Paper, Toast } from "../../parts";

// 2D Animation: a storyboard of three panels, an animation canvas with a bouncing ball and its
// onion-skin frames, a character saying hello, and a "Voice-over synced" toast.

// The ball's earlier frames along its arc, on a 300 × 160 canvas (oldest first).
const ghosts = [
  { x: 30, y: 40, opacity: 0.15 },
  { x: 75, y: 70, opacity: 0.25 },
  { x: 120, y: 110, opacity: 0.35 },
  { x: 165, y: 135, opacity: 0.5 },
];

function Panel({ number, children }: { number: number; children: ReactNode }) {
  return (
    <span className="flex flex-col gap-[0.8cqw]">
      <span className="relative aspect-[4/3] overflow-hidden rounded-[1cqw] border border-primary/15 bg-primary/[0.03]">
        {children}
        <span className="absolute top-[0.6cqw] left-[0.8cqw] font-mono text-[1.2cqw] text-primary/45">{number}</span>
      </span>
      <Bar className="h-[0.9cqw] w-4/5 bg-primary/20" />
    </span>
  );
}

export function TwoDAnimationScene() {
  return (
    <Canvas>
      {/* The storyboard. */}
      <Paper style={at(0, 20, 340)} className="p-[2cqw] motion-safe:animate-drift">
        <span className="text-[1.8cqw] font-semibold">Storyboard</span>
        <div className="mt-[1.4cqw] grid grid-cols-3 gap-[1.4cqw]">
          <Panel number={1}>
            <span className="absolute top-[22%] right-[18%] size-[3.4cqw] rounded-full bg-coral" />
            <span className="absolute inset-x-0 bottom-0 h-[30%] bg-primary/10" />
          </Panel>
          <Panel number={2}>
            <span className="absolute bottom-[30%] left-1/2 h-[45%] w-[26%] -translate-x-1/2 rounded-t-full bg-primary/70" />
            <span className="absolute bottom-[68%] left-1/2 size-[3cqw] -translate-x-1/2 rounded-full bg-crimson" />
            <span className="absolute inset-x-0 bottom-0 h-[30%] bg-primary/10" />
          </Panel>
          <Panel number={3}>
            <span className="absolute top-[30%] left-[18%] h-[1.4cqw] w-[60%] rounded-full bg-brand-gradient" />
            <span className="absolute top-[52%] left-[18%] h-[1cqw] w-[40%] rounded-full bg-primary/30" />
          </Panel>
        </div>
      </Paper>

      {/* The animation canvas. */}
      <Glass style={{ ...at(100, 225, 340), ...delay(-1.6) }} className="p-[2cqw] motion-safe:animate-drift">
        <div className="flex items-center justify-between text-[1.5cqw] text-light/60">
          <span className="font-semibold text-white">Bounce</span>
          <span className="font-mono">Frame 12 / 24</span>
        </div>
        <svg viewBox="0 0 300 160" className="mt-[1.2cqw] block h-auto w-full">
          <path d="M10 40 Q120 20 210 140" fill="none" stroke="white" strokeOpacity="0.25" strokeDasharray="4 6" />
          <line x1="0" y1="152" x2="300" y2="152" stroke="white" strokeOpacity="0.2" />
          {ghosts.map(({ x, y, opacity }) => (
            <circle key={x} cx={x} cy={y} r="12" fill="#fa6143" fillOpacity={opacity} />
          ))}
          <g className="motion-safe:animate-[float_0.6s_cubic-bezier(0.5,0,0.5,1)_infinite_alternate]">
            <ellipse cx="215" cy="138" rx="15" ry="13" fill="url(#td-ball)" />
          </g>
          <defs>
            <radialGradient id="td-ball" cx="0.35" cy="0.3">
              <stop offset="0" stopColor="#ffd9cf" />
              <stop offset="0.4" stopColor="#fa6143" />
              <stop offset="1" stopColor="#c91d4c" />
            </radialGradient>
          </defs>
        </svg>
      </Glass>

      {/* A character saying hello. */}
      <Paper style={{ ...at(390, 50, 190), ...delay(-2.8) }} className="p-[2cqw] motion-safe:animate-drift">
        <span className="absolute -top-[2.4cqw] right-[2cqw] rounded-[1.2cqw] rounded-br-none bg-brand-gradient px-[1.6cqw] py-[0.8cqw] text-[1.8cqw] font-semibold text-white motion-safe:animate-[rise_0.6s_var(--ease-out-soft)_1s_both]">
          Hello!
        </span>
        <svg viewBox="0 0 100 110" className="mx-auto block w-4/5">
          <circle cx="50" cy="34" r="22" fill="#ffd9cf" />
          <path d="M28 30 Q30 8 50 10 Q72 8 72 32 Q62 20 46 22 Q36 22 28 30Z" fill="#151936" />
          <circle cx="42" cy="36" r="2.6" fill="#151936" />
          <circle cx="58" cy="36" r="2.6" fill="#151936" />
          <path d="M43 45 Q50 51 57 45" fill="none" stroke="#151936" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18 108 Q18 66 50 64 Q82 66 82 108Z" fill="url(#td-shirt)" />
          <defs>
            <linearGradient id="td-shirt" x1="0" x2="1">
              <stop offset="0" stopColor="#c91d4c" />
              <stop offset="1" stopColor="#fa6143" />
            </linearGradient>
          </defs>
        </svg>
      </Paper>

      <Toast label="Voice-over synced" detail="English · 1:30" style={at(330, 430)} wait={-0.9}>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </Toast>
    </Canvas>
  );
}
