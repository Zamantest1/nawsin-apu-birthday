import { useState } from 'react';
import { STORY_CONFIG } from '../config';

interface EnvelopeGateProps {
  onOpen: (withMusic: boolean) => void;
}

export function EnvelopeGate({ onOpen }: EnvelopeGateProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = (withMusic: boolean) => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => onOpen(withMusic), 620);
  };

  return (
    <main className="relative min-h-[100svh] grid place-items-center px-5 py-12 overflow-hidden bg-[radial-gradient(110%_90%_at_50%_0%,#123424_0%,#081e15_55%,#06150f_100%)]">
      {/* Soft radial candlelight aura */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(78vw,560px)] h-[min(78vw,560px)] rounded-full bg-brass/10 blur-3xl"
      />

      <div
        className={`relative z-10 w-full max-w-md text-center transition-all duration-700 ease-out ${
          opening ? 'opacity-0 scale-95 -translate-y-3' : 'opacity-100 scale-100'
        }`}
      >
        <p className="tracking-[0.42em] text-[11px] uppercase text-brass font-medium">
          {STORY_CONFIG.birthDateline}
        </p>

        <h1 className="mt-5 text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.06] text-ivory">
          A little story,
          <br />
          <span className="italic text-champagne font-normal">
            sealed for you
          </span>
        </h1>

        <p className="mt-4 text-sm sm:text-base text-cream/70 font-light">
          Prepared for {STORY_CONFIG.recipientShort} — on her twenty-eighth year.
        </p>

        {/* Interactive Wax-Sealed Envelope */}
        <button
          id="open-letter-btn"
          type="button"
          onClick={() => handleOpen(true)}
          aria-label="Unseal and open birthday keepsake"
          className="envelope-float group mt-10 mx-auto block w-full max-w-[340px] aspect-[16/10] rounded-2xl relative border border-brass/40 bg-gradient-to-br from-[#163c2a] via-[#0e2a1d] to-[#071911] shadow-[0_34px_80px_rgba(0,0,0,0.68)] transition-transform duration-300 hover:border-brass/75 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
        >
          {/* Inner hairline border */}
          <span className="absolute inset-2.5 rounded-xl border border-brass/25 pointer-events-none" />

          {/* Envelope flap */}
          <span
            aria-hidden
            className={`absolute inset-x-0 top-0 h-[54%] bg-gradient-to-b from-ivory/10 to-transparent transition-transform duration-500 origin-top pointer-events-none ${
              opening ? '-scale-y-75 opacity-40' : 'group-hover:opacity-90'
            }`}
            style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
          />

          {/* Diagonal fold hairlines */}
          <svg
            aria-hidden
            viewBox="0 0 340 212"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="0"
              x2="170"
              y2="114"
              stroke="#cfa968"
              strokeWidth="0.75"
            />
            <line
              x1="340"
              y1="0"
              x2="170"
              y2="114"
              stroke="#cfa968"
              strokeWidth="0.75"
            />
            <line
              x1="0"
              y1="212"
              x2="138"
              y2="92"
              stroke="#cfa968"
              strokeWidth="0.6"
            />
            <line
              x1="340"
              y1="212"
              x2="202"
              y2="92"
              stroke="#cfa968"
              strokeWidth="0.6"
            />
          </svg>

          {/* Custom Botanical Wax Seal */}
          <span
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full grid place-items-center transition-all duration-500 ${
              opening
                ? 'scale-125 opacity-0'
                : 'group-hover:scale-105 shadow-[0_8px_28px_rgba(207,169,104,0.42)]'
            }`}
          >
            <svg viewBox="0 0 64 64" className="w-16 h-16">
              <defs>
                <radialGradient id="waxGold" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#f0d9a8" />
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

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            id="open-story-cta"
            type="button"
            onClick={() => handleOpen(true)}
            className="inline-flex items-center gap-2.5 rounded-full border border-brass/50 bg-brass/15 px-7 py-3 text-xs font-medium tracking-[0.22em] uppercase text-champagne transition hover:bg-brass hover:text-night focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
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
