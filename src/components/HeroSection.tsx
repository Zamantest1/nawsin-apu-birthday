import { PHOTOS } from '../photos';
import { STORY_CONFIG } from '../config';

interface HeroSectionProps {
  onScrollNext: () => void;
}

export function HeroSection({ onScrollNext }: HeroSectionProps) {
  return (
    <section
      id="arrival"
      className="relative min-h-[100svh] flex flex-col justify-end overflow-hidden pt-16"
    >
      <img
        src={PHOTOS['photo-01.webp']}
        alt="Watercolor painting of misty green mountains at sunrise, framed by tea leaves"
        className="kenburns absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Multi-stop gradient scrim ensuring crisp legibility across desktop and mobile */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,21,15,0.62) 0%, rgba(6,21,15,0.48) 36%, rgba(6,21,15,0.82) 60%, rgba(6,21,15,0.97) 88%, #06150f 100%)',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto w-full text-center px-5 pb-14 sm:pb-20 pt-24">
        <p className="hero-in tracking-[0.42em] text-[11px] uppercase text-champagne font-medium drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          Chapter One · She Arrives
        </p>

        <p
          className="hero-in mt-3.5 tracking-[0.26em] text-xs uppercase text-ivory/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
          style={{ animationDelay: '0.12s' }}
        >
          {STORY_CONFIG.birthDateLabel} · {STORY_CONFIG.birthCity}
        </p>

        <h1
          className="hero-in mt-5 text-4xl sm:text-6xl md:text-7xl font-medium leading-[1.06] text-ivory drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]"
          style={{ animationDelay: '0.24s' }}
        >
          On this day, the world grew a little{' '}
          <em className="italic text-champagne font-normal">softer</em>.
        </h1>

        <p
          className="hero-in serif italic text-2xl sm:text-4xl text-champagne mt-5 drop-shadow-[0_2px_14px_rgba(0,0,0,0.75)]"
          style={{ animationDelay: '0.36s' }}
        >
          Happy Birthday, {STORY_CONFIG.recipientShort}
        </p>

        <p
          className="hero-in mt-4 text-sm sm:text-base md:text-lg text-cream/85 font-light max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
          style={{ animationDelay: '0.48s' }}
        >
          Twenty-eight years ago on a quiet Ramadan morning, a story began in
          Rajshahi — and every year since, you have made the rooms you enter a
          little warmer.
        </p>

        <div className="hero-in mt-9" style={{ animationDelay: '0.6s' }}>
          <button
            id="hero-scroll-btn"
            type="button"
            onClick={onScrollNext}
            className="inline-flex items-center gap-3 rounded-full border border-brass/45 bg-night/60 backdrop-blur-sm px-6 py-3 text-xs tracking-[0.22em] uppercase text-champagne transition hover:bg-brass hover:text-night focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
          >
            <span>Turn the first page</span>
            <span aria-hidden>↓</span>
          </button>
        </div>
      </div>
    </section>
  );
}
