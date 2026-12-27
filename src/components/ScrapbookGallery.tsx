import { useEffect, useState } from 'react';
import { PHOTOS } from '../photos';
import { STORY_CONFIG } from '../config';

export function ScrapbookGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const items = STORY_CONFIG.photos;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length]);

  return (
    <section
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
          Little moments kept close — tap any photograph to open it in full
          frame.
        </p>
      </div>

      {/* Curated Responsive Museum Grid (cuts vertical fatigue while honoring every photo) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        {items.map((item, idx) => (
          <figure
            key={item.file}
            className={`reveal archival-mat rounded-2xl p-3.5 ${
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
                className="w-full aspect-[4/4.3] object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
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

      {/* Fullscreen Lightbox Modal */}
      {activeIndex !== null && (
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
            <div className="w-full flex items-center justify-between mb-4 text-xs tracking-[0.22em] uppercase text-brass">
              <span>
                {items[activeIndex].frame} · {activeIndex + 1} / {items.length}
              </span>
              <button
                id="lightbox-close-btn"
                type="button"
                onClick={() => setActiveIndex(null)}
                className="rounded-full border border-brass/40 px-3.5 py-1.5 text-[11px] text-ivory hover:bg-brass hover:text-night transition"
              >
                Close ✕
              </button>
            </div>

            <div className="archival-mat rounded-2xl p-3 sm:p-4 w-full">
              <img
                src={PHOTOS[items[activeIndex].file]}
                alt={`${STORY_CONFIG.recipientShort} — ${items[activeIndex].caption}`}
                className="w-full max-h-[68vh] object-contain rounded-xl bg-night"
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
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + items.length) % items.length
                  )
                }
                className="rounded-full border border-brass/35 px-5 py-2 text-xs tracking-[0.2em] uppercase text-ivory hover:border-brass hover:text-champagne transition"
              >
                ← Prev
              </button>
              <button
                id="lightbox-next-btn"
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % items.length)
                }
                className="rounded-full border border-brass/35 px-5 py-2 text-xs tracking-[0.2em] uppercase text-ivory hover:border-brass hover:text-champagne transition"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
