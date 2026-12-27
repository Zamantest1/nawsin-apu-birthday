import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PHOTOS } from '../photos';
import { STORY_CONFIG } from '../config';

gsap.registerPlugin(ScrollTrigger);

export function ScrapbookGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [slideshow, setSlideshow] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const items = STORY_CONFIG.photos;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.scrapbook-card', {
        y: 52,
        opacity: 0,
        scale: 0.94,
        duration: 0.85,
        stagger: { amount: 0.55, from: 'start' },
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.scrapbook-grid',
          start: 'top 82%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (activeIndex === null) {
      setSlideshow(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setSlideshow(false);
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSlideshow(false);
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length]);

  useEffect(() => {
    if (!slideshow || activeIndex === null) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) =>
        prev === null ? null : (prev + 1) % items.length
      );
    }, 3400);
    return () => window.clearInterval(id);
  }, [slideshow, activeIndex, items.length]);

  const handleOpenSlideshow = () => {
    setActiveIndex(0);
    setSlideshow(true);
  };

  return (
    <section
      ref={sectionRef}
      id="scrapbook"
      className="relative px-4 sm:px-6 py-20 sm:py-28 max-w-6xl mx-auto"
    >
      <div className="reveal text-center mb-14">
        <p className="tracking-[0.42em] text-[11px] uppercase text-brass font-medium">
          Chapter Four · The Scrapbook
        </p>
        <h2 className="mt-3 text-4xl sm:text-5xl md:text-6xl font-semibold text-ivory">
          Eight Frames of You
        </h2>
        <div className="rule-ornament mt-5">
          <span className="w-1.5 h-1.5 rotate-45 bg-brass inline-block" />
        </div>
        <p className="mt-5 text-cream/75 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-light">
          Little moments kept close — tap any photograph to open it, or play
          them together as a reel.
        </p>

        <button
          id="start-slideshow-btn"
          type="button"
          onClick={handleOpenSlideshow}
          className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-brass/45 bg-brass/12 px-5 py-2.5 text-[11px] tracking-[0.22em] uppercase text-champagne transition hover:bg-brass hover:text-night"
        >
          <span aria-hidden>▶</span>
          <span>Play Photo Reel</span>
        </button>
      </div>

      {/* Curated Responsive Museum Grid */}
      <div className="scrapbook-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        {items.map((item, idx) => (
          <figure
            key={item.file}
            className={`scrapbook-card archival-mat rounded-2xl p-3.5 ${
              idx % 2 === 1 ? 'lg:mt-7' : ''
            }`}
          >
            <button
              id={`scrapbook-photo-${idx + 1}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${item.caption} in full frame`}
              className="group relative block w-full overflow-hidden rounded-xl bg-night focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
            >
              <img
                src={PHOTOS[item.file]}
                alt={`${STORY_CONFIG.recipientShort} — ${item.caption}`}
                loading="lazy"
                className="w-full aspect-[4/4.3] object-cover object-top transition-transform duration-700 group-hover:scale-[1.06]"
              />
              <span className="absolute bottom-2.5 right-2.5 rounded-full bg-night/75 border border-brass/35 px-2.5 py-0.5 text-[10px] tracking-[0.2em] uppercase text-champagne opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                View
              </span>
            </button>

            <figcaption className="pt-3.5 px-1 pb-1">
              <div className="flex items-center justify-between text-[10px] tracking-[0.25em] uppercase text-brass/80">
                <span>{item.frame}</span>
                <span>28 · XII</span>
              </div>
              <p className="serif text-xl sm:text-2xl text-ivory mt-1.5 leading-snug">
                {item.caption}
              </p>
              <p className="text-xs text-cream/65 font-light mt-1 leading-relaxed">
                {item.subcaption}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Fullscreen Lightbox & Auto-Play Reel Modal */}
      {activeIndex !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={items[activeIndex].caption}
            className="fixed inset-0 z-[70] bg-night/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={() => setActiveIndex(null)}
          >
            <div
              className="relative w-full max-w-2xl flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between mb-4 text-xs tracking-[0.22em] uppercase text-brass gap-2">
                <span>
                  {items[activeIndex].frame} · {activeIndex + 1} / {items.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    id="lightbox-reel-toggle"
                    type="button"
                    onClick={() => setSlideshow((s) => !s)}
                    className={`rounded-full border px-3.5 py-1.5 text-[10px] tracking-[0.2em] uppercase transition ${
                      slideshow
                        ? 'border-brass bg-brass text-night font-medium'
                        : 'border-brass/40 text-champagne hover:border-brass'
                    }`}
                  >
                    {slideshow ? 'Pause Reel' : 'Auto Reel'}
                  </button>
                  <button
                    id="lightbox-close-btn"
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    className="rounded-full border border-brass/40 px-3.5 py-1.5 text-[11px] text-ivory hover:bg-brass hover:text-night transition"
                  >
                    Close ✕
                  </button>
                </div>
              </div>

              <div className="archival-mat rounded-2xl p-3 sm:p-4 w-full">
                <img
                  key={items[activeIndex].file}
                  src={PHOTOS[items[activeIndex].file]}
                  alt={`${STORY_CONFIG.recipientShort} — ${items[activeIndex].caption}`}
                  className="w-full max-h-[65vh] object-contain rounded-xl bg-night hero-in"
                />
              </div>

              <div className="mt-5 text-center">
                <p className="serif italic text-2xl sm:text-3xl text-champagne">
                  {items[activeIndex].caption}
                </p>
                <p className="mt-1.5 text-sm text-cream/75 font-light">
                  {items[activeIndex].subcaption}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <button
                  id="lightbox-prev-btn"
                  type="button"
                  onClick={() => {
                    setSlideshow(false);
                    setActiveIndex(
                      (activeIndex - 1 + items.length) % items.length
                    );
                  }}
                  className="rounded-full border border-brass/35 px-5 py-2 text-xs tracking-[0.2em] uppercase text-ivory hover:border-brass hover:text-champagne transition"
                >
                  ← Prev
                </button>
                <button
                  id="lightbox-next-btn"
                  type="button"
                  onClick={() => {
                    setSlideshow(false);
                    setActiveIndex((activeIndex + 1) % items.length);
                  }}
                  className="rounded-full border border-brass/35 px-5 py-2 text-xs tracking-[0.2em] uppercase text-ivory hover:border-brass hover:text-champagne transition"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
