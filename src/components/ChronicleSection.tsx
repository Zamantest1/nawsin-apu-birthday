import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CONFIG } from '../config';

gsap.registerPlugin(ScrollTrigger);

export function ChronicleSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const paper = paperRef.current;
    const stamp = stampRef.current;
    if (!section || !paper || !stamp) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        paper,
        { y: 48, rotateX: 8, scale: 0.96, transformPerspective: 1200 },
        {
          y: 0,
          rotateX: 0,
          scale: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: paper,
            start: 'top 82%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        stamp,
        { scale: 2.1, opacity: 0, rotate: -18 },
        {
          scale: 1,
          opacity: 0.85,
          rotate: -8,
          duration: 0.65,
          delay: 0.35,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: paper,
            start: 'top 76%',
            once: true,
          },
        }
      );

      gsap.from('.almanac-item', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.almanac-strip',
          start: 'top 88%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chronicle"
      className="relative px-4 sm:px-6 py-20 sm:py-28 max-w-4xl mx-auto"
    >
      <div className="reveal text-center mb-12">
        <p className="tracking-[0.42em] text-[11px] uppercase text-brass font-medium">
          Chapter Two · The Morning Paper
        </p>
        <h2 className="mt-3 text-4xl sm:text-5xl md:text-6xl font-semibold text-ivory">
          The Rajshahi Chronicle
        </h2>
        <div className="rule-ornament mt-5">
          <span className="w-1.5 h-1.5 rotate-45 bg-brass inline-block" />
        </div>
        <p className="mt-5 text-cream/75 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-light">
          Everything the sky, the radio, and the morning air looked like on the
          day {STORY_CONFIG.recipientFull} arrived.
        </p>
      </div>

      {/* Broadsheet Newspaper Card */}
      <article
        ref={paperRef}
        className="parchment-sheet rounded-lg p-6 sm:p-10 md:p-14 relative overflow-hidden will-change-transform"
      >
        {/* Animated Archival Ink Stamp */}
        <div
          ref={stampRef}
          aria-hidden
          className="hidden sm:flex absolute right-7 top-7 w-24 h-24 rounded-full border-2 border-dashed border-[#8c3d2d]/60 items-center justify-center text-center pointer-events-none select-none"
        >
          <div className="text-[9px] leading-tight tracking-[0.18em] uppercase font-semibold text-[#8c3d2d]/85">
            28 DEC
            <br />
            1998
            <br />
            VERIFIED
          </div>
        </div>

        {/* Masthead */}
        <header className="text-center border-b-2 border-ink/80 pb-5">
          <p className="text-[10px] tracking-[0.38em] uppercase text-ink/70 font-medium">
            Archival Keepsake Edition · Vol. XXVIII
          </p>
          <h3 className="mt-2 text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink">
            The Rajshahi Morning
          </h3>
          <div className="mt-4 pt-3 border-t border-ink/25 flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.18em] uppercase text-ink/80 font-medium">
            <span>{STORY_CONFIG.birthDateLabel}</span>
            <span>{STORY_CONFIG.birthCity}</span>
            <span>Ramadan Dawn</span>
          </div>
        </header>

        {/* Headline & Deck */}
        <div className="text-center my-8 sm:my-10">
          <h4 className="text-3xl sm:text-5xl font-semibold leading-[1.05] text-ink">
            Someone Special Was Born Today
          </h4>
          <p className="mt-3 serif italic text-lg sm:text-xl text-ink/80 max-w-xl mx-auto">
            A clear winter morning, a brightening waxing moon, and one small
            arrival who would quietly brighten every life around her.
          </p>
        </div>

        {/* Two-Column Editorial Copy */}
        <div className="grid md:grid-cols-2 gap-7 text-[15.5px] sm:text-[16.5px] leading-[1.85] font-light text-ink/90">
          <div className="space-y-4">
            <p className="dropcap">
              <strong className="font-semibold text-ink">
                {STORY_CONFIG.recipientFull}
              </strong>{' '}
              arrived in Rajshahi on Monday, 28 December 1998, during the calm
              rhythm of Ramadan. Dawn opened cool and misty at 12.9°C, the sun
              rose at 6:47 AM, and by afternoon winter light warmed the city to
              24.4°C before setting at 5:26 PM.
            </p>
            <p>
              Across Bangladesh — then home to roughly 127 million people — 1998
              was the year the Bangabandhu Bridge finally linked east and west
              across the Jamuna, opening new roads across the country.
            </p>
          </div>

          <div className="space-y-4">
            <p>
              Above Rajshahi that night, a waxing gibbous moon hung 73% lit,
              growing steadily toward fullness. Around the world, “I’m Your
              Angel” stood at No. 1 on the charts — a title that feels almost
              written for the occasion.
            </p>
            <p>
              No morning paper could have predicted the warmth, the quiet care,
              or the ease of her laughter. Twenty-eight years and 10,227 days
              later, the record can finally be printed properly.
            </p>
          </div>
        </div>

        {/* Pull Quote */}
        <blockquote className="my-8 py-5 px-4 border-y border-ink/20 text-center">
          <p className="serif italic text-2xl sm:text-3xl text-ink">
            “The city did not know it yet, but it had just become a little
            kinder.”
          </p>
        </blockquote>

        {/* Atmospheric Almanac Strip with Custom SVG 73% Moon */}
        <div className="almanac-strip grid grid-cols-2 lg:grid-cols-4 gap-5 pt-2 text-ink">
          <div className="almanac-item border-l-2 border-[#8c6b2d]/45 pl-3.5">
            <p className="text-[10px] tracking-[0.24em] uppercase text-ink/65 font-semibold">
              Winter Air
            </p>
            <p className="serif text-2xl font-semibold mt-1">12.9° → 24.4°C</p>
            <p className="text-xs text-ink/75 mt-1">
              Misty dawn, clear sunlit afternoon
            </p>
          </div>

          <div className="almanac-item border-l-2 border-[#8c6b2d]/45 pl-3.5">
            <p className="text-[10px] tracking-[0.24em] uppercase text-ink/65 font-semibold">
              Daylight
            </p>
            <p className="serif text-2xl font-semibold mt-1">6:47 AM · 5:26 PM</p>
            <p className="text-xs text-ink/75 mt-1">
              Ten hours and thirty-nine minutes of gold
            </p>
          </div>

          <div className="almanac-item border-l-2 border-[#8c6b2d]/45 pl-3.5 flex items-start gap-3">
            <svg
              aria-hidden
              viewBox="0 0 36 36"
              className="w-8 h-8 shrink-0 mt-1"
            >
              <circle cx="18" cy="18" r="15" fill="#242016" fillOpacity="0.16" />
              <path
                d="M18 3a15 15 0 0 1 0 30c-5.5 0-8-6.7-8-15s2.5-15 8-15z"
                fill="#8c6b2d"
              />
            </svg>
            <div>
              <p className="text-[10px] tracking-[0.24em] uppercase text-ink/65 font-semibold">
                Night Sky
              </p>
              <p className="serif text-2xl font-semibold mt-1">73% Moon</p>
              <p className="text-xs text-ink/75 mt-1">
                Waxing gibbous · Capricorn
              </p>
            </div>
          </div>

          <div className="almanac-item border-l-2 border-[#8c6b2d]/45 pl-3.5">
            <p className="text-[10px] tracking-[0.24em] uppercase text-ink/65 font-semibold">
              On The Radio
            </p>
            <p className="serif text-2xl font-semibold mt-1">“I’m Your Angel”</p>
            <p className="text-xs text-ink/75 mt-1">
              World No. 1 song that December week
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
