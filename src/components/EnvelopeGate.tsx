import { useState } from 'react';
import { STORY_CONFIG } from '../config';

interface EnvelopeGateProps {
  onOpen: (withMusic: boolean) => void;
}

export function EnvelopeGate({ onOpen }: EnvelopeGateProps) {
  const [opening, setOpening] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleOpen = (withMusic: boolean) => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => onOpen(withMusic), 950);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (opening || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  return (
    <main className="relative min-h-[100svh] grid place-items-center px-5 py-12 overflow-hidden bg-[radial-gradient(110%_90%_at_50%_0%,#143a28_0%,#081e15_55%,#06150f_100%)]">
      {/* Breathing candlelight aura */}
      <div
        aria-hidden
        className="pulse-aura pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(85vw,600px)] h-[min(85vw,600px)] rounded-full bg-brass/12 blur-3xl"
      />

      {/* Slowly rotating celestial filigree ring */}
      <svg
        aria-hidden
        viewBox="0 0 400 400"
        className="orbit-spin pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,540px)] h-[min(92vw,540px)] opacity-20"
      >
        <circle
          cx="200"
          cy="200"
          r="186"
          fill="none"
          stroke="#cfa968"
          strokeWidth="0.7"
          strokeDasharray="3 9"
        />
        <circle
          cx="200"
          cy="200"
          r="164"
          fill="none"
          stroke="#cfa968"
          strokeWidth="0.5"
        />
        {[0, 90, 180, 270].map((deg) => (
          <circle
            key={deg}
            cx={200 + 186 * Math.cos((deg * Math.PI) / 180)}
            cy={200 + 186 * Math.sin((deg * Math.PI) / 180)}
            r="3"
            fill="#e3c790"
          />
        ))}
      </svg>

      <div
        className={`relative z-10 w-full max-w-md text-center transition-all duration-700 ease-out ${
          opening ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
        }`}
        style={{ transitionDelay: opening ? '380ms' : '0ms' }}
      >
        <p className="hero-in tracking-[0.42em] text-[11px] uppercase text-brass font-medium">
          {STORY_CONFIG.birthDateline}
        </p>

        <h1
          className="hero-in mt-5 text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.06] text-ivory"
          style={{ animationDelay: '0.1s' }}
        >
          A little story,
          <br />
          <span className="italic text-champagne font-normal">
            sealed for you
          </span>
        </h1>

        <p
          className="hero-in mt-4 text-sm sm:text-base text-cream/75 font-light"
          style={{ animationDelay: '0.2s' }}
        >
          Prepared for {STORY_CONFIG.recipientShort} — on her twenty-eighth year.
        </p>

        {/* Interactive 3D Wax-Sealed Envelope */}
        <div className="mt-10 mx-auto max-w-[344px]" style={{ perspective: '1000px' }}>
          <button
            id="open-letter-btn"
            type="button"
            onClick={() => handleOpen(true)}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            aria-label="Unseal and open birthday keepsake"
            style={{
              transform: opening
                ? 'rotateX(6deg) scale(1.03)'
                : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transformStyle: 'preserve-3d',
            }}
            className="envelope-float group w-full aspect-[16/10] rounded-2xl relative border border-brass/45 bg-gradient-to-br from-[#18412d] via-[#0e2a1d] to-[#071911] shadow-[0_38px_85px_rgba(0,0,0,0.72)] transition-transform duration-300 ease-out hover:border-brass/80 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
          >
            {/* Emerging Antique Letter Card when opening */}
            <span
              aria-hidden
              className={`absolute inset-x-4 top-2 h-[78%] rounded-lg parchment-sheet pointer-events-none transition-all duration-700 ease-out flex flex-col items-center justify-center ${
                opening
                  ? '-translate-y-12 opacity-100 shadow-2xl'
                  : 'translate-y-2 opacity-0'
              }`}
            >
              <span className="text-[9px] tracking-[0.3em] uppercase text-ink/60">
                28 December 1998
              </span>
              <span className="serif italic text-xl text-ink mt-1">
                Happy Birthday, Apu
              </span>
            </span>

            {/* Specular sheen sweep */}
            <span
              aria-hidden
              className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none"
            >
              <span className="envelope-shine absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-ivory/10 to-transparent" />
            </span>

            {/* Inner hairline border */}
            <span className="absolute inset-2.5 rounded-xl border border-brass/25 pointer-events-none" />

            {/* 3D Animated Envelope Flap */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-ivory/14 via-ivory/5 to-transparent transition-transform duration-500 ease-out origin-top pointer-events-none"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                transform: opening ? 'rotateX(-165deg)' : 'rotateX(0deg)',
              }}
            />

            {/* Diagonal fold hairlines */}
            <svg
              aria-hidden
              viewBox="0 0 340 212"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
              preserveAspectRatio="none"
            >
              <line x1="0" y1="0" x2="170" y2="114" stroke="#cfa968" strokeWidth="0.75" />
              <line x1="340" y1="0" x2="170" y2="114" stroke="#cfa968" strokeWidth="0.75" />
              <line x1="0" y1="212" x2="138" y2="92" stroke="#cfa968" strokeWidth="0.6" />
              <line x1="340" y1="212" x2="202" y2="92" stroke="#cfa968" strokeWidth="0.6" />
            </svg>

            {/* Custom Botanical Wax Seal with Burst */}
            <span
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full grid place-items-center transition-all duration-500 ${
                opening
                  ? 'scale-150 rotate-45 opacity-0'
                  : 'group-hover:scale-110 shadow-[0_8px_32px_rgba(207,169,104,0.48)]'
              }`}
            >
              <svg viewBox="0 0 64 64" className="w-16 h-16">
                <defs>
                  <radialGradient id="waxGold" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#f4dfb2" />
                    <stop offset="55%" stopColor="#cfa968" />
                    <stop offset="100%" stopColor="#8d682d" />
                  </radialGradient>
                </defs>
                <path
                  d="M32 3c5 0 8 3 12 4s8 2 11 6 3 8 5 12 1 8-1 12-4 7-6 11-5 7-9 9-8 1-12 2-8 2-12 0-7-5-10-8-6-6-7-10 0-8-1-12 1-9 4-12 7-4 11-7 7-7 12-7z"
                  fill="url(#waxGold)"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="20"
                  fill="none"
                  stroke="#06150f"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                <text
                  x="32"
                  y="37"
                  textAnchor="middle"
                  fill="#06150f"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontWeight="700"
                  fontSize="17"
                  letterSpacing="1"
                >
                  N
                </text>
              </svg>
            </span>

            <span className="absolute bottom-4 inset-x-0 text-[10px] tracking-[0.34em] uppercase text-brass/90">
              For Nawsin Apu · Birthday Edition
            </span>
          </button>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            id="open-story-cta"
            type="button"
            onClick={() => handleOpen(true)}
            className="inline-flex items-center gap-2.5 rounded-full border border-brass/55 bg-brass/18 px-7 py-3 text-xs font-medium tracking-[0.22em] uppercase text-champagne transition-all duration-300 hover:bg-brass hover:text-night hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
          >
            <span>Break the Seal &amp; Enter</span>
            <span aria-hidden>→</span>
          </button>

          <button
            id="open-silent-cta"
            type="button"
            onClick={() => handleOpen(false)}
            className="text-[11px] tracking-[0.16em] uppercase text-sage/75 hover:text-ivory transition"
          >
            Open without ambient music
          </button>
        </div>
      </div>
    </main>
  );
}
