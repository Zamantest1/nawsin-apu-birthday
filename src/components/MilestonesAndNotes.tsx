import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CONFIG } from '../config';

gsap.registerPlugin(ScrollTrigger);

function AnimatedCounter({
  to,
  format = (v: number) => Math.round(v).toLocaleString(),
}: {
  to: number;
  format?: (v: number) => string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const formatRef = useRef(format);
  formatRef.current = format;
  const doneRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (doneRef.current) {
      el.textContent = formatRef.current(to);
      return;
    }

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      doneRef.current = true;
      el.textContent = formatRef.current(to);
      return;
    }

    el.textContent = formatRef.current(0);
    let tween: gsap.core.Tween | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        const state = { value: 0 };
        tween = gsap.to(state, {
          value: to,
          duration: 1.8,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = formatRef.current(state.value);
          },
          onComplete: () => {
            doneRef.current = true;
            el.textContent = formatRef.current(to);
          },
        });
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, [to]);

  return <span ref={ref}>{format(to)}</span>;
}

export function MilestonesAndNotes() {
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement>(null);

  const allOpened = STORY_CONFIG.keepsakeNotes.every((n) => opened[n.numeral]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.note-flip-card', {
        y: 44,
        opacity: 0,
        rotateX: -12,
        duration: 0.85,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.notes-grid',
          start: 'top 84%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const toggleNote = (numeral: string) => {
    setOpened((prev) => ({ ...prev, [numeral]: !prev[numeral] }));
  };

  const toggleAll = () => {
    if (allOpened) {
      setOpened({});
    } else {
      const next: Record<string, boolean> = {};
      STORY_CONFIG.keepsakeNotes.forEach((n) => {
        next[n.numeral] = true;
      });
      setOpened(next);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="notes"
      className="relative px-4 sm:px-6 py-20 sm:py-28 max-w-5xl mx-auto"
    >
      {/* Milestones Editorial Ledger */}
      <div className="reveal text-center mb-16 sm:mb-20">
        <p className="tracking-[0.42em] text-[11px] uppercase text-brass font-medium">
          Chapter Three · The Counting &amp; Three Notes
        </p>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-brass/20 border-y border-brass/20 py-8 sm:py-10">
          <div className="py-5 sm:py-0 px-4">
            <p className="serif text-5xl sm:text-6xl md:text-7xl font-semibold text-champagne">
              <AnimatedCounter to={STORY_CONFIG.yearsCount} />
            </p>
            <p className="mt-2.5 text-[11px] tracking-[0.28em] uppercase text-cream/70">
              Years of Light
            </p>
          </div>

          <div className="py-5 sm:py-0 px-4">
            <p className="serif text-5xl sm:text-6xl md:text-7xl font-semibold text-champagne">
              <AnimatedCounter to={STORY_CONFIG.daysCount} />
            </p>
            <p className="mt-2.5 text-[11px] tracking-[0.28em] uppercase text-cream/70">
              Days &amp; Counting
            </p>
          </div>

          <div className="py-5 sm:py-0 px-4">
            <p className="serif text-5xl sm:text-6xl md:text-7xl font-semibold text-champagne">
              <AnimatedCounter
                to={STORY_CONFIG.birthYear}
                format={(v) => String(Math.round(v))}
              />
            </p>
            <p className="mt-2.5 text-[11px] tracking-[0.28em] uppercase text-cream/70">
              The Year It Began
            </p>
          </div>
        </div>
      </div>

      {/* Section Header for 3D Flip Keepsake Notes */}
      <div className="reveal text-center mb-10">
        <h2 className="text-4xl sm:text-5xl font-semibold text-ivory">
          Three Notes Kept For You
        </h2>
        <div className="rule-ornament mt-5">
          <span className="w-1.5 h-1.5 rotate-45 bg-brass inline-block" />
        </div>
        <p className="mt-4 text-cream/75 text-sm sm:text-base max-w-lg mx-auto font-light">
          Each card turns over to reveal a quiet wish for your twenty-eighth
          year. Tap any note to unseal it.
        </p>

        <button
          id="toggle-all-notes"
          type="button"
          onClick={toggleAll}
          className="mt-5 text-[11px] tracking-[0.22em] uppercase text-brass hover:text-champagne underline underline-offset-4 transition"
        >
          {allOpened ? 'Seal all notes' : 'Unseal all three notes'}
        </button>
      </div>

      {/* 3D Flip Keepsake Cards */}
      <div className="notes-grid grid md:grid-cols-3 gap-6">
        {STORY_CONFIG.keepsakeNotes.map((note) => {
          const isOpen = Boolean(opened[note.numeral]);
          return (
            <div key={note.numeral} className="note-flip-card flip-perspective min-h-[296px] sm:min-h-[316px]">
              <button
                id={`keepsake-note-${note.numeral}`}
                type="button"
                onClick={() => toggleNote(note.numeral)}
                aria-expanded={isOpen}
                className="w-full h-full min-h-[296px] sm:min-h-[316px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brass rounded-2xl"
              >
                <div className={`flip-inner ${isOpen ? 'is-flipped' : ''}`}>
                  {/* Front (Sealed Velvet) */}
                  <div className="flip-face absolute inset-0 editorial-surface rounded-2xl p-7 flex flex-col justify-between hover:border-brass/60 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span className="serif text-3xl font-semibold text-champagne">
                        {note.numeral}
                      </span>
                      <span className="text-[10px] tracking-[0.26em] uppercase px-2.5 py-1 rounded-full border border-brass/30 text-brass/90">
                        Sealed
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] tracking-[0.26em] uppercase text-brass">
                        {note.label}
                      </p>
                      <h3 className="mt-2 text-2xl sm:text-3xl font-semibold leading-snug text-ivory">
                        {note.title}
                      </h3>
                    </div>

                    <div className="pt-4 border-t border-brass/20 flex items-center justify-between">
                      <span className="serif italic text-lg text-cream/75">
                        {note.teaser}
                      </span>
                      <span aria-hidden className="text-brass text-lg">
                        ↻
                      </span>
                    </div>
                  </div>

                  {/* Back (Unsealed Parchment Letter) */}
                  <div className="flip-face flip-face-back absolute inset-0 parchment-sheet rounded-2xl p-7 flex flex-col justify-between border border-[#9b7b42]/45">
                    <div className="flex items-center justify-between gap-2">
                      <span className="serif text-3xl font-semibold text-[#7c5c24]">
                        {note.numeral}
                      </span>
                      <span className="text-[10px] tracking-[0.26em] uppercase px-2.5 py-1 rounded-full border border-ink/25 text-ink/75">
                        Unsealed
                      </span>
                    </div>

                    <div className="my-auto py-3">
                      <p className="text-[10px] tracking-[0.26em] uppercase text-[#7c5c24] font-semibold">
                        {note.label}
                      </p>
                      <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-ink/90 font-normal">
                        {note.letter}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-ink/15 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase text-ink/60">
                      <span>{note.title}</span>
                      <span>Tap to fold ↻</span>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
