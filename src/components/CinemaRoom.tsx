import { useEffect, useMemo, useRef, useState } from 'react';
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
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [dimmed, setDimmed] = useState(false);
  const [thumbStage, setThumbStage] = useState<'portrait' | 'hd' | 'fallback'>(
    'portrait'
  );
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    YOUTUBE_VIDEO_ORIENTATION
  );
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeUrl = YOUTUBE_VIDEO_URL.trim() || previewInput.trim();
  const parsed = useMemo(() => parseYouTubeUrl(activeUrl), [activeUrl]);
  const hasInvalidPreview =
    !YOUTUBE_VIDEO_URL.trim() && previewInput.trim().length > 0 && !parsed;

  const isPortrait = orientation === 'portrait';

  useEffect(() => {
    setThumbStage(isPortrait ? 'portrait' : 'hd');
  }, [parsed?.videoId, isPortrait]);

  const requestHighestQuality = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const cmds = [
      { event: 'listening' },
      { event: 'command', func: 'setPlaybackQualityRange', args: ['hd1080', 'highres'] },
      { event: 'command', func: 'setPlaybackQuality', args: ['hd1080'] },
    ];
    cmds.forEach((msg) => {
      win.postMessage(JSON.stringify(msg), 'https://www.youtube.com');
    });
  };

  const handlePlay = () => {
    setCurtainOpen(true);
    onFilmStart();
    window.setTimeout(() => setPlaying(true), 420);
  };

  const thumbnailSrc = parsed
    ? thumbStage === 'portrait'
      ? parsed.portraitThumbnailUrl
      : thumbStage === 'hd'
        ? parsed.hdThumbnailUrl
        : parsed.fallbackThumbnailUrl
    : '';

  const iframeSrc = useMemo(() => {
    if (!parsed) return '';
    const origin =
      typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
    return `${parsed.embedUrl}&autoplay=1${origin}`;
  }, [parsed]);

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
        className={`reveal editorial-surface rounded-3xl p-5 sm:p-8 md:p-10 transition-all duration-500 relative overflow-hidden ${
          dimmed
            ? 'z-50 border-brass/55 shadow-[0_32px_100px_rgba(0,0,0,0.85)]'
            : 'z-10'
        }`}
      >
        {/* Subtle breathing ambient backlight inside screening room */}
        <div
          aria-hidden
          className="pulse-aura pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-brass/10 blur-3xl"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-brass/15">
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

        <div className="relative z-10">
          {parsed ? (
            <>
              <div
                className={`relative mx-auto overflow-hidden rounded-2xl border border-brass/40 bg-night shadow-[0_28px_70px_rgba(0,0,0,0.72)] transition-all duration-500 ${
                  isPortrait
                    ? 'aspect-[9/16] w-full max-w-[340px] sm:max-w-[380px]'
                    : 'aspect-video w-full'
                }`}
              >
                {playing ? (
                  <iframe
                    ref={iframeRef}
                    className="w-full h-full"
                    src={iframeSrc}
                    title={`Birthday film for ${STORY_CONFIG.recipientShort}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    onLoad={() => {
                      requestHighestQuality();
                      window.setTimeout(requestHighestQuality, 650);
                      window.setTimeout(requestHighestQuality, 1600);
                    }}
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
                      src={thumbnailSrc}
                      alt="Birthday film preview frame"
                      onError={() => {
                        setThumbStage((prev) =>
                          prev === 'portrait'
                            ? 'hd'
                            : prev === 'hd'
                              ? 'fallback'
                              : 'fallback'
                        );
                      }}
                      className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-700"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-night/45"
                    />

                    {/* Twin parting velvet theater curtains */}
                    <span
                      aria-hidden
                      className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#0a2318] via-[#0e2d1f]/80 to-transparent transition-transform duration-500 ease-in-out ${
                        curtainOpen ? '-translate-x-full' : 'translate-x-0'
                      }`}
                    />
                    <span
                      aria-hidden
                      className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#0a2318] via-[#0e2d1f]/80 to-transparent transition-transform duration-500 ease-in-out ${
                        curtainOpen ? 'translate-x-full' : 'translate-x-0'
                      }`}
                    />

                    <div
                      className={`absolute inset-0 flex flex-col items-center justify-center px-4 transition-opacity duration-300 ${
                        curtainOpen ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-brass/85 bg-night/75 backdrop-blur-md grid place-items-center transition-transform duration-300 group-hover:scale-110 group-hover:bg-brass group-hover:text-night text-champagne shadow-[0_14px_42px_rgba(0,0,0,0.75)]">
                        <svg
                          viewBox="0 0 24 24"
                          className="w-7 h-7 ml-0.5"
                          fill="currentColor"
                        >
                          <path d="M8 5.5v13l11-6.5-11-6.5z" />
                        </svg>
                      </span>
                    </div>

                    <div
                      className={`absolute inset-x-0 bottom-0 pb-6 pt-12 px-4 bg-gradient-to-t from-night via-night/80 to-transparent transition-opacity duration-300 ${
                        curtainOpen ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      <span className="block serif italic text-2xl text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                        Begin the film
                      </span>
                      <span className="mt-1 block text-[10px] tracking-[0.26em] uppercase text-champagne/90">
                        HD 1080p Portrait · Tap to Play
                      </span>
                    </div>
                  </button>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[11px] tracking-[0.18em] uppercase text-cream/65">
                <a
                  href={parsed.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brass hover:text-champagne underline underline-offset-4 transition"
                >
                  Open in YouTube ↗
                </a>

                {!YOUTUBE_VIDEO_URL.trim() && (
                  <button
                    id="clear-youtube-preview-btn"
                    type="button"
                    onClick={() => {
                      setPreviewInput('');
                      setPlaying(false);
                      setCurtainOpen(false);
                      setShowPreviewDrawer(true);
                    }}
                    className="text-brass hover:text-champagne underline underline-offset-4 transition"
                  >
                    Change or clear link
                  </button>
                )}
              </div>
            </>
          ) : (
            <div
              className={`mx-auto rounded-2xl border border-dashed border-brass/35 bg-night/55 px-6 flex flex-col items-center justify-center transition-all duration-500 ${
                isPortrait
                  ? 'aspect-[9/16] max-w-[340px] sm:max-w-[380px] py-10'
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
                        setCurtainOpen(false);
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
      </div>
    </section>
  );
}
