import { useEffect, useRef, useState } from 'react';
import { STORY_CONFIG } from '../config';

interface CakeFinaleProps {
  onWishMade: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  alpha: number;
}

export function CakeFinale({ onWishMade }: CakeFinaleProps) {
  const [blown, setBlown] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!blown) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const palette = ['#e3c790', '#cfa968', '#f6f0e3', '#9db4a3'];
    const particles: Particle[] = Array.from({ length: 64 }, (_, i) => ({
      x: rect.width * (0.2 + ((i * 19) % 60) / 100),
      y: rect.height * 0.25 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 4.2,
      vy: -3.2 - Math.random() * 4.5,
      size: 4 + Math.random() * 5,
      color: palette[i % palette.length],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.14,
      alpha: 1,
    }));

    let raf = 0;
    const frame = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      let alive = false;

      for (const p of particles) {
        p.vy += 0.11;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        if (p.y > rect.height * 0.72) {
          p.alpha -= 0.018;
        }
        if (p.alpha > 0.02) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();
        }
      }

      if (alive) {
        raf = window.requestAnimationFrame(frame);
      }
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [blown]);

  const handleToggleCandles = () => {
    const next = !blown;
    setBlown(next);
    if (next) onWishMade();
  };

  const candlePositions = [110, 135, 160, 185, 210];

  return (
    <section
      id="wish"
      className="relative px-4 sm:px-6 pt-20 pb-28 sm:py-28 max-w-3xl mx-auto text-center overflow-hidden"
    >
      {/* Canvas gold-leaf celebration */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />

      <div className="reveal relative z-10">
        <p className="tracking-[0.42em] text-[11px] uppercase text-brass font-medium">
          Final Chapter · Make A Wish
        </p>
        <h2 className="mt-3 text-4xl sm:text-5xl md:text-6xl font-semibold text-ivory">
          Close Your Eyes &amp; Blow
        </h2>
        <div className="rule-ornament mt-5">
          <span className="w-1.5 h-1.5 rotate-45 bg-brass inline-block" />
        </div>
        <p className="mt-5 text-cream/75 text-sm sm:text-base max-w-md mx-auto leading-relaxed font-light">
          Think of something you truly want this year — then tap the cake to
          extinguish all five candles.
        </p>
      </div>

      {/* Custom Illustrated SVG Two-Tier Cake */}
      <div className="reveal relative z-10 mt-10">
        <button
          id="cake-blow-btn"
          type="button"
          onClick={handleToggleCandles}
          aria-pressed={blown}
          aria-label={
            blown
              ? 'Relight the birthday candles'
              : 'Make a wish and blow out the birthday candles'
          }
          className="group mx-auto block w-full max-w-[300px] focus:outline-none focus-visible:ring-2 focus-visible:ring-brass rounded-3xl p-2 transition-transform active:scale-[0.98]"
        >
          <svg
            viewBox="0 0 320 260"
            className="w-full h-auto drop-shadow-[0_24px_48px_rgba(0,0,0,0.65)]"
          >
            <defs>
              <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#cfa968" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#cfa968" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cakeFrosting" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbf5e8" />
                <stop offset="100%" stopColor="#e8dac0" />
              </linearGradient>
              <linearGradient id="brassRim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9c793b" />
                <stop offset="50%" stopColor="#ebd39e" />
                <stop offset="100%" stopColor="#9c793b" />
              </linearGradient>
            </defs>

            {/* Ambient candle halo */}
            {!blown && (
              <ellipse
                cx="160"
                cy="58"
                rx="88"
                ry="34"
                fill="url(#flameGlow)"
              />
            )}

            {/* Five Candles */}
            {candlePositions.map((cx, i) => (
              <g key={cx}>
                {/* Candle body */}
                <rect
                  x={cx - 4}
                  y={64}
                  width={8}
                  height={36}
                  rx={3}
                  fill="#f6f0e3"
                  stroke="#cfa968"
                  strokeWidth="0.9"
                />
                <path
                  d={`M${cx - 4} 73l8 4M${cx - 4} 83l8 4M${cx - 4} 93l8 4`}
                  stroke="#cfa968"
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                />
                {/* Wick */}
                <line
                  x1={cx}
                  y1={58}
                  x2={cx}
                  y2={64}
                  stroke="#2b2419"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                {/* Flame OR rising smoke */}
                {!blown ? (
                  <g
                    className="candle-flame"
                    style={{ animationDelay: `${i * 0.18}s` }}
                  >
                    <path
                      d={`M${cx} 40 C${cx + 5.5} 48 ${cx + 4.5} 57 ${cx} 58 C${cx - 4.5} 57 ${cx - 5.5} 48 ${cx} 40Z`}
                      fill="#e8a948"
                    />
                    <path
                      d={`M${cx} 45 C${cx + 2.8} 50 ${cx + 2.3} 55 ${cx} 56 C${cx - 2.3} 55 ${cx - 2.8} 50 ${cx} 45Z`}
                      fill="#fff6d6"
                    />
                  </g>
                ) : (
                  <path
                    d={`M${cx} 56 Q${cx - 4} 46 ${cx + 2} 37 Q${cx + 6} 29 ${cx} 20`}
                    fill="none"
                    stroke="#d7d2c7"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    className="smoke-wisp"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                )}
              </g>
            ))}

            {/* Upper Tier */}
            <rect
              x="92"
              y="98"
              width="136"
              height="52"
              rx="10"
              fill="url(#cakeFrosting)"
              stroke="#cfa968"
              strokeWidth="1.2"
            />
            {/* Upper Scalloped Icing */}
            <path
              d="M92 108 Q109 121 126 108 Q143 121 160 108 Q177 121 194 108 Q211 121 228 108"
              fill="none"
              stroke="#cfa968"
              strokeWidth="1.4"
              strokeOpacity="0.7"
            />
            <rect
              x="92"
              y="142"
              width="136"
              height="7"
              fill="url(#brassRim)"
              opacity="0.85"
            />

            {/* Lower Tier */}
            <rect
              x="60"
              y="149"
              width="200"
              height="64"
              rx="12"
              fill="url(#cakeFrosting)"
              stroke="#cfa968"
              strokeWidth="1.2"
            />
            {/* Delicate botanical wreath garland on lower tier */}
            <path
              d="M72 174 Q116 192 160 174 Q204 192 248 174"
              fill="none"
              stroke="#3b6e52"
              strokeWidth="1.6"
              strokeOpacity="0.65"
            />
            {[94, 126, 160, 194, 226].map((dotX) => (
              <circle
                key={dotX}
                cx={dotX}
                cy={dotX === 160 ? 174 : 182}
                r="3.2"
                fill="#cfa968"
              />
            ))}
            <rect
              x="60"
              y="204"
              width="200"
              height="8"
              fill="url(#brassRim)"
              opacity="0.88"
            />

            {/* Cake Pedestal Stand */}
            <ellipse
              cx="160"
              cy="215"
              rx="124"
              ry="10"
              fill="#cfa968"
              fillOpacity="0.28"
              stroke="#cfa968"
              strokeWidth="1.2"
            />
            <path
              d="M142 224 L136 244 L184 244 L178 224 Z"
              fill="url(#brassRim)"
              opacity="0.85"
            />
            <ellipse cx="160" cy="245" rx="46" ry="5.5" fill="url(#brassRim)" />
          </svg>
        </button>

        <p
          id="cake-status-label"
          className="mt-4 tracking-[0.32em] text-[11px] uppercase text-brass font-medium"
        >
          {blown
            ? 'Candles extinguished · Tap cake to relight'
            : 'Tap the cake to blow out the candles'}
        </p>
      </div>

      {/* Closing Dedication Card */}
      <div
        className={`relative z-10 mt-16 transition-all duration-700 ${
          blown ? 'opacity-100 translate-y-0' : 'opacity-90'
        }`}
      >
        <div className="editorial-surface rounded-3xl p-8 sm:p-12">
          <p className="text-[10px] tracking-[0.35em] uppercase text-brass">
            {blown ? 'Your Wish Is On Its Way' : 'Always'}
          </p>
          <h3 className="mt-4 text-4xl sm:text-6xl font-medium leading-[1.06] text-ivory">
            Happy Birthday,
            <br />
            <span className="italic text-champagne font-normal">
              {STORY_CONFIG.recipientShort}.
            </span>
          </h3>
          <p className="mt-6 text-base sm:text-lg text-cream/80 font-light leading-relaxed max-w-xl mx-auto">
            May this twenty-eighth year hold you gently — good health, quiet
            mornings, meaningful journeys, and people who love you the way you
            deserve to be loved. Today, and every day after.
          </p>

          <div className="rule-ornament mt-8">
            <span className="w-1.5 h-1.5 rotate-45 bg-brass inline-block" />
          </div>

          <p className="serif mt-6 text-3xl italic text-champagne">
            {STORY_CONFIG.signOff}
          </p>
          <p className="mt-10 tracking-[0.35em] text-[10px] uppercase text-cream/45">
            {STORY_CONFIG.editionFooter}
          </p>
        </div>
      </div>
    </section>
  );
}
