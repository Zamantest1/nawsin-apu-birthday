import { useMemo, useState } from 'react';
import {
  STORY_CONFIG,
  YOUTUBE_VIDEO_ORIENTATION,
  YOUTUBE_VIDEO_URL,
} from '../config';
import { parseYouTubeUrl } from '../utils/youtube';

interface CinemaRoomProps {
  onFilmStart: () => void;
}

export function CinemaRoom({ onFilmStart }: CinemaRoomProps) {
  const [previewInput, setPreviewInput] = useState('');
  const [showPreviewDrawer, setShowPreviewDrawer] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [dimmed, setDimmed] = useState(false);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    YOUTUBE_VIDEO_ORIENTATION
  );

  const activeUrl = YOUTUBE_VIDEO_URL.trim() || previewInput.trim();
  const parsed = useMemo(() => parseYouTubeUrl(activeUrl), [activeUrl]);
  const hasInvalidPreview =
    !YOUTUBE_VIDEO_URL.trim() && previewInput.trim().length > 0 && !parsed;

  const isPortrait = orientation === 'portrait';

  const handlePlay = () => {
    setPlaying(true);
    onFilmStart();
  };

  return (
    <section
      id="film"
      className="relative px-4 sm:px-6 py-20 sm:py-28 max-w-4xl mx-auto text-center"
    >
      {/* Dim-the-lights backdrop */}
      {dimmed && (
        <div
          aria-hidden
          onClick={() => setDimmed(false)}
          className="fixed inset-0 z-40 bg-[#020805]/92 backdrop-blur-sm transition-opacity duration-500"
        />
      )}

      <div className="reveal mb-12 relative z-10">
        <p className="tracking-[0.42em] text-[11px] uppercase text-brass font-medium">
          Chapter Five · The Birthday Film
        </p>
        <h2 className="mt-3 text-4xl sm:text-5xl md:text-6xl font-semibold text-ivory">
          A Film Made For You
        </h2>
        <div className="rule-ornament mt-5">
          <span className="w-1.5 h-1.5 rotate-45 bg-brass inline-block" />
        </div>
        <p className="mt-5 text-cream/75 text-sm sm:text-base max-w-lg mx-auto leading-relaxed font-light">
          Words and photographs can only carry so much — press play when you
          are ready to watch slowly.
        </p>
      </div>

      {/* Velvet Screening Frame */}
      <div
        className={`reveal editorial-surface rounded-3xl p-5 sm:p-8 md:p-10 transition-all duration-500 ${
          dimmed
            ? 'relative z-50 border-brass/55 shadow-[0_32px_100px_rgba(0,0,0,0.85)]'
            : 'relative z-10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-brass/15">
          <span className="text-[10px] tracking-[0.32em] uppercase text-brass">
            Screening Room · {STORY_CONFIG.birthDateline}
          </span>

          <div className="flex items-center gap-2">
            <button
              id="toggle-aspect-btn"
              type="button"
              onClick={() =>
                setOrientation((o) =>
                  o === 'portrait' ? 'landscape' : 'portrait'
                )
              }
              className="rounded-full border border-brass/25 px-3 py-1 text-[10px] tracking-[0.18em] uppercase text-cream/70 hover:border-brass/60 hover:text-champagne transition"
            >
              {isPortrait ? '9:16 Portrait' : '16:9 Wide'}
            </button>

            <button
              id="dim-lights-btn"
              type="button"
              onClick={() => setDimmed((d) => !d)}
              className={`rounded-full border px-3.5 py-1 text-[10px] tracking-[0.22em] uppercase transition ${
                dimmed
                  ? 'border-brass bg-brass text-night font-medium'
                  : 'border-brass/30 text-cream/75 hover:border-brass hover:text-champagne'
              }`}
            >
              {dimmed ? 'Restore Lights' : 'Dim the Lights'}
            </button>
          </div>
        </div>

        {parsed ? (
          <>
            <div
              className={`relative mx-auto overflow-hidden rounded-2xl border border-brass/35 bg-night shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-all duration-500 ${
                isPortrait
                  ? 'aspect-[9/16] w-full max-w-[330px] sm:max-w-[370px]'
                  : 'aspect-video w-full'
              }`}
            >
              {playing ? (
                <iframe
                  className="w-full h-full"
                  src={`${parsed.embedUrl}&autoplay=1`}
                  title={`Birthday film for ${STORY_CONFIG.recipientShort}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  id="film-curtain-play-btn"
                  type="button"
                  onClick={handlePlay}
                  aria-label="Play birthday film"
                  className="group relative w-full h-full block focus:outline-none"
                >
                  <img
                    src={parsed.thumbnailUrl}
                    alt="Birthday film preview frame"
                    className="w-full h-full object-cover opacity-75 group-hover:opacity-90 group-hover:scale-[1.02] transition-all duration-700"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/35 to-night/45"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
                    <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-brass/70 bg-night/75 backdrop-blur-sm grid place-items-center transition-transform duration-300 group-hover:scale-105 group-hover:bg-brass group-hover:text-night text-champagne shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-7 h-7 ml-0.5"
                        fill="currentColor"
                      >
                        <path d="M8 5.5v13l11-6.5-11-6.5z" />
                      </svg>
                    </span>
                    <span className="mt-4 serif italic text-xl sm:text-2xl text-ivory">
                      Begin the film
                    </span>
                  </div>
                </button>
              )}
            </div>

            {!YOUTUBE_VIDEO_URL.trim() && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[11px] tracking-[0.18em] uppercase text-cream/70">
                <span>Previewing link</span>
                <button
                  id="clear-youtube-preview-btn"
                  type="button"
                  onClick={() => {
                    setPreviewInput('');
                    setPlaying(false);
                    setShowPreviewDrawer(true);
                  }}
                  className="text-brass hover:text-champagne underline underline-offset-4 transition"
                >
                  Change or clear link
                </button>
              </div>
            )}
          </>
        ) : (
          <div
            className={`mx-auto rounded-2xl border border-dashed border-brass/30 bg-night/55 px-6 flex flex-col items-center justify-center transition-all duration-500 ${
              isPortrait
                ? 'aspect-[9/16] max-w-[330px] sm:max-w-[370px] py-10'
                : 'py-14 sm:py-16 w-full'
            }`}
          >
            <div className="mx-auto w-16 h-16 rounded-full border border-brass/45 bg-forest/70 grid place-items-center text-champagne">
              <svg
                viewBox="0 0 24 24"
                className="w-6 h-6 ml-0.5"
                fill="currentColor"
              >
                <path d="M8 5.5v13l11-6.5-11-6.5z" />
              </svg>
            </div>

            <p className="mt-5 text-[10px] tracking-[0.28em] uppercase text-brass/80">
              {isPortrait ? 'Portrait Reel · 9:16' : 'Widescreen · 16:9'}
            </p>

            <h3 className="mt-2 text-3xl sm:text-4xl font-semibold text-ivory">
              Your Birthday Film Awaits
            </h3>
            <p className="mt-3 text-sm text-cream/70 font-light max-w-xs mx-auto leading-relaxed">
              The vertical screening frame is ready. Once you share your
              YouTube link, it will appear cleanly right here.
            </p>

            <div className="mt-7 w-full max-w-xs">
              <button
                id="toggle-youtube-preview-btn"
                type="button"
                onClick={() => setShowPreviewDrawer((s) => !s)}
                className="text-[11px] tracking-[0.22em] uppercase text-brass hover:text-champagne underline underline-offset-4 transition"
              >
                {showPreviewDrawer
                  ? 'Hide link tester'
                  : 'Test a YouTube link here'}
              </button>

              {showPreviewDrawer && (
                <div className="mt-4 text-left">
                  <label
                    htmlFor="youtube-preview-input"
                    className="block text-[10px] tracking-[0.2em] uppercase text-cream/65 mb-2"
                  >
                    Paste YouTube URL (watch, youtu.be, shorts)
                  </label>
                  <input
                    id="youtube-preview-input"
                    type="url"
                    value={previewInput}
                    onChange={(e) => {
                      setPreviewInput(e.target.value);
                      setPlaying(false);
                    }}
                    placeholder="https://youtube.com/shorts/..."
                    className="w-full rounded-xl border border-brass/35 bg-night px-3.5 py-2.5 text-sm text-ivory placeholder:text-cream/35 focus:border-brass focus:outline-none"
                  />
                  {hasInvalidPreview && (
                    <p className="mt-2 text-xs text-champagne/80">
                      Please enter a valid YouTube link or 11-character video ID.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <p className="serif mt-6 italic text-lg sm:text-xl text-cream/75">
          A keepsake for today — and for every birthday after.
        </p>
      </div>
    </section>
  );
}
