import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { STORY_CONFIG } from '../config';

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

  const allOpened = STORY_CONFIG.keepsakeNotes.every((n) => opened[n.numeral]);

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

      {/* Section Header for Interactive Wax-Sealed Notes */}
      <div className="reveal text-center mb-10">
        <h2 className="text-4xl sm:text-5xl font-semibold text-ivory">
          Three Notes Kept For You
        </h2>
        <div className="rule-ornament mt-5">
          <span className="w-1.5 h-1.5 rotate-45 bg-brass inline-block" />
        </div>
        <p className="mt-4 text-cream/75 text-sm sm:text-base max-w-lg mx-auto font-light">
          Each card holds a small wish for your twenty-eighth year. Tap any note
          to unseal it.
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

      {/* Truly Interactive Keepsake Note Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {STORY_CONFIG.keepsakeNotes.map((note) => {
          const isOpen = Boolean(opened[note.numeral]);
          return (
            <button
              key={note.numeral}
              id={`keepsake-note-${note.numeral}`}
              type="button"
              onClick={() => toggleNote(note.numeral)}
              aria-expanded={isOpen}
              className={`reveal text-left rounded-2xl p-7 transition-all duration-500 border focus:outline-none focus-visible:ring-2 focus-visible:ring-brass ${
                isOpen
                  ? 'parchment-sheet border-[#9b7b42]/45 -translate-y-1'
                  : 'editorial-surface hover:border-brass/50 hover:-translate-y-1'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`serif text-3xl font-semibold ${
                    isOpen ? 'text-[#7c5c24]' : 'text-champagne'
                  }`}
                >
                  {note.numeral}
                </span>
                <span
                  className={`text-[10px] tracking-[0.26em] uppercase px-2.5 py-1 rounded-full border ${
                    isOpen
                      ? 'border-ink/25 text-ink/75'
                      : 'border-brass/30 text-brass/90'
                  }`}
                >
                  {isOpen ? 'Unsealed' : 'Sealed'}
                </span>
              </div>

              <p
                className={`mt-5 text-[11px] tracking-[0.26em] uppercase ${
                  isOpen ? 'text-[#7c5c24]' : 'text-brass'
                }`}
              >
                {note.label}
              </p>

              <h3
                className={`mt-2 text-2xl sm:text-3xl font-semibold leading-snug ${
                  isOpen ? 'text-ink' : 'text-ivory'
                }`}
              >
                {note.title}
              </h3>

              <div
                className={`mt-4 pt-4 border-t ${
                  isOpen ? 'border-ink/15' : 'border-brass/20'
                }`}
              >
                {isOpen ? (
                  <p className="text-sm sm:text-[15px] leading-relaxed text-ink/85 font-normal">
                    {note.letter}
                  </p>
                ) : (
                  <p className="serif italic text-lg text-cream/70 flex items-center justify-between">
                    <span>{note.teaser}</span>
                    <span aria-hidden className="text-brass">
                      →
                    </span>
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
