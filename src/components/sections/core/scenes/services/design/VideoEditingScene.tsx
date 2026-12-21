import { at, Bar, Canvas, delay, Glass, IconBadge, LineIcon, Phone, Toast, WindowDots } from "../../parts";

// Video Editing: an editor with a preview (captions on) above a video track of clips and an audio
// track's waveform, the export progress running across, a vertical reel on a phone, a cut badge,
// and a "Captions added" toast.

// The audio track's waveform heights (% of the track).
const wave = [30, 55, 40, 70, 45, 85, 60, 35, 75, 50, 90, 40, 65, 30, 55, 80, 45, 60, 35, 70, 50, 40, 65, 30];

export function VideoEditingScene() {
  return (
    <Canvas>
      {/* The editor. */}
      <Glass style={at(0, 40, 410)} className="overflow-hidden motion-safe:animate-drift">
        <div className="flex items-center gap-[1.6cqw] border-b border-white/10 px-[2cqw] py-[1.3cqw]">
          <WindowDots />
          <span className="text-[1.6cqw] text-light/55">company-profile.edit</span>
        </div>
        <div className="p-[2cqw]">
          <div className="relative grid aspect-[16/8] place-items-center overflow-hidden rounded-[1.4cqw] bg-linear-to-br from-[#2a2f63] to-[#0b0e24]">
            <span className="absolute -top-[4cqw] left-[20%] size-[16cqw] rounded-full bg-coral/50 blur-[3cqw]" />
            <span className="absolute -right-[3cqw] -bottom-[5cqw] size-[16cqw] rounded-full bg-crimson/50 blur-[3cqw]" />
            <span className="relative grid size-[5.6cqw] place-items-center rounded-full bg-white/90 text-crimson">
              <LineIcon className="size-[2.6cqw] fill-current">
                <path d="M8 5v14l11-7Z" />
              </LineIcon>
            </span>
            <span className="absolute bottom-[1.4cqw] left-1/2 -translate-x-1/2 rounded-[0.6cqw] bg-black/55 px-[1.4cqw] py-[0.5cqw] text-[1.5cqw] whitespace-nowrap text-white">
              Built for growing businesses
            </span>
          </div>

          {/* The tracks. */}
          <div className="relative mt-[1.8cqw] space-y-[1cqw]">
            <div className="flex items-center gap-[1.2cqw]">
              <span className="w-[3.6cqw] font-mono text-[1.3cqw] text-light/50">V1</span>
              <span className="flex h-[3cqw] flex-1 gap-[0.5cqw]">
                <span className="w-[22%] rounded-[0.6cqw] bg-crimson/85" />
                <span className="w-[30%] rounded-[0.6cqw] bg-coral/85" />
                <span className="w-[18%] rounded-[0.6cqw] bg-[#7a1430]" />
                <span className="flex-1 rounded-[0.6cqw] bg-crimson/60" />
              </span>
            </div>
            <div className="flex items-center gap-[1.2cqw]">
              <span className="w-[3.6cqw] font-mono text-[1.3cqw] text-light/50">A1</span>
              <span className="flex h-[3cqw] flex-1 items-center gap-[0.35cqw] rounded-[0.6cqw] bg-white/[0.06] px-[0.6cqw]">
                {wave.map((height, index) => (
                  <span key={index} className="flex-1 rounded-full bg-light/45" style={{ height: `${height}%` }} />
                ))}
              </span>
            </div>
            <span className="absolute inset-y-0 right-0 left-[4.8cqw] overflow-hidden rounded-[0.6cqw]">
              <span className="absolute inset-0 bg-white/10 motion-safe:animate-[type_5s_linear_infinite]" />
            </span>
          </div>
        </div>
      </Glass>

      {/* A vertical reel. */}
      <Phone style={{ ...at(425, 30, 165, 340), ...delay(-2) }} className="motion-safe:animate-drift">
        <div className="relative size-full bg-brand-gradient">
          <span className="absolute -top-[4cqw] -left-[4cqw] size-[18cqw] rounded-full bg-white/15" />
          <span className="absolute top-[42%] left-1/2 grid size-[5cqw] -translate-x-1/2 place-items-center rounded-full bg-white/90 text-crimson">
            <LineIcon className="size-[2.4cqw] fill-current">
              <path d="M8 5v14l11-7Z" />
            </LineIcon>
          </span>
          <span className="absolute inset-x-[2cqw] bottom-[3cqw] space-y-[0.8cqw]">
            <Bar className="h-[1.4cqw] w-4/5 bg-white" />
            <Bar className="h-[1.4cqw] w-1/2 bg-white/75" />
          </span>
        </div>
      </Phone>

      {/* A cut. */}
      <IconBadge style={at(345, 345, 60)} wait={-3}>
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
      </IconBadge>

      <Toast label="Captions added" detail="Auto-synced · EN" style={at(30, 420)} wait={-1.2}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M7 15h4M13 15h4M7 11h2M11 11h6" />
      </Toast>
    </Canvas>
  );
}
