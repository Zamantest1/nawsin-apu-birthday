import { useEffect, useMemo, useRef, useState } from 'react';
import {
  STORY_CONFIG,
  YOUTUBE_VIDEO_ORIENTATION,
  YOUTUBE_VIDEO_URL,
} from '../config';
import {
  formatTime,
  loadYouTubeIframeApi,
  parseYouTubeUrl,
  YTPlayerInstance,
} from '../utils/youtube';

interface CinemaRoomProps {
  onFilmStart: () => void;
}

export function CinemaRoom({ onFilmStart }: CinemaRoomProps) {
  const [previewInput, setPreviewInput] = useState('');
  const [showPreviewDrawer, setShowPreviewDrawer] = useState(false);
  const [started, setStarted] = useState(false);
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playerReady, setPlayerReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dimmed, setDimmed] = useState(false);
  const [thumbStage, setThumbStage] = useState<'portrait' | 'hd' | 'fallback'>(
    'portrait'
  );
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    YOUTUBE_VIDEO_ORIENTATION
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const pendingPlayRef = useRef(false);

  const activeUrl = YOUTUBE_VIDEO_URL.trim() || previewInput.trim();
  const parsed = useMemo(() => parseYouTubeUrl(activeUrl), [activeUrl]);
  const hasInvalidPreview =
    !YOUTUBE_VIDEO_URL.trim() && previewInput.trim().length > 0 && !parsed;

  const isPortrait = orientation === 'portrait';

  useEffect(() => {
    setThumbStage(isPortrait ? 'portrait' : 'hd');
  }, [parsed?.videoId, isPortrait]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Initialize hidden YouTube IFrame API player with controls=0 so our custom UI owns playback
  useEffect(() => {
    if (!parsed || !mountRef.current) return;
    let dead = false;

    setPlayerReady(false);
    setHasError(false);
    setCurrentTime(0);
    setDuration(0);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (dead || !mountRef.current) return;

        mountRef.current.innerHTML = '';
        const target = document.createElement('div');
        mountRef.current.appendChild(target);

        const player = new YT.Player(target, {
          videoId: parsed.videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            vq: 'hd1080',
            origin: window.location.origin,
          },
          events: {
            onReady: (ev) => {
              if (dead) return;
              playerRef.current = ev.target;
              ev.target.setPlaybackQuality('hd1080');
              setDuration(ev.target.getDuration() || 0);
              setPlayerReady(true);

              const iframeEl =
                mountRef.current?.querySelector('iframe') ?? null;
              if (iframeEl) {
                iframeEl.setAttribute(
                  'referrerpolicy',
                  'strict-origin-when-cross-origin'
                );
                iframeEl.style.width = '100%';
                iframeEl.style.height = '100%';
                iframeEl.style.pointerEvents = 'none';
              }

              if (pendingPlayRef.current) {
                pendingPlayRef.current = false;
                ev.target.unMute();
                ev.target.setPlaybackQuality('hd1080');
                ev.target.playVideo();
              }
            },
            onStateChange: (ev) => {
              if (dead) return;
              const { PLAYING, PAUSED, ENDED } = YT.PlayerState;
              if (ev.data === PLAYING) {
                ev.target.setPlaybackQuality('hd1080');
                setDuration(ev.target.getDuration() || 0);
                setIsPlaying(true);
                setIsPaused(false);
                setIsEnded(false);
              } else if (ev.data === PAUSED) {
                setIsPlaying(false);
                setIsPaused(true);
              } else if (ev.data === ENDED) {
                setIsPlaying(false);
                setIsPaused(false);
                setIsEnded(true);
              }
            },
            onError: () => {
              if (dead) return;
              setHasError(true);
              setIsPlaying(false);
            },
          },
        });

        playerRef.current = player;
      })
      .catch(() => {
        if (!dead) setHasError(true);
      });

    return () => {
      dead = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [parsed?.videoId]);

  // Poll playback progress while playing & preempt YouTube end-screen suggestions
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      const d = p.getDuration() || 0;
      const t = p.getCurrentTime() || 0;
      if (d > 0) setDuration(d);
      setCurrentTime(t);
      if (d > 1.5 && d - t <= 0.35) {
        p.pauseVideo();
        setIsPlaying(false);
        setIsPaused(false);
        setIsEnded(true);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const handleStartFilm = () => {
    onFilmStart();
    setCurtainOpen(true);
    setStarted(true);
    setIsEnded(false);
    setIsPaused(false);

    if (playerRef.current && playerReady) {
      playerRef.current.unMute();
      playerRef.current.setPlaybackQuality('hd1080');
      playerRef.current.playVideo();
      setIsMuted(false);
    } else {
      pendingPlayRef.current = true;
    }
  };

  const handleTogglePlayPause = () => {
    const p = playerRef.current;
    if (!p || !playerReady) return;
    if (isEnded) {
      p.seekTo(0, true);
      p.playVideo();
      setIsEnded(false);
      return;
    }
    if (isPlaying) {
      p.pauseVideo();
    } else {
      p.setPlaybackQuality('hd1080');
      p.playVideo();
    }
  };

  const handleToggleMute = () => {
    const p = playerRef.current;
    if (!p || !playerReady) return;
    if (isMuted) {
      p.unMute();
      setIsMuted(false);
    } else {
      p.mute();
      setIsMuted(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const p = playerRef.current;
    if (!p || !playerReady) return;
    const next = Number(e.target.value);
    setCurrentTime(next);
    p.seekTo(next, true);
    if (isEnded) {
      setIsEnded(false);
      p.playVideo();
    }
  };

  const handleToggleFullscreen = () => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!document.fullscreenElement) {
      void stage.requestFullscreen?.().catch(() => undefined);
    } else {
      void document.exitFullscreen?.().catch(() => undefined);
    }
  };

  const thumbnailSrc = parsed
    ? thumbStage === 'portrait'
      ? parsed.portraitThumbnailUrl
      : thumbStage === 'hd'
        ? parsed.hdThumbnailUrl
        : parsed.fallbackThumbnailUrl
    : '';

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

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
              {/* Custom Website-Native Video Player Stage */}
              <div
                ref={stageRef}
                className={`relative mx-auto overflow-hidden rounded-2xl border border-brass/40 bg-night shadow-[0_28px_70px_rgba(0,0,0,0.72)] transition-all duration-500 select-none ${
                  isFullscreen
                    ? 'w-screen h-screen max-w-none rounded-none border-none flex items-center justify-center bg-black'
                    : isPortrait
                      ? 'aspect-[9/16] w-full max-w-[340px] sm:max-w-[380px]'
                      : 'aspect-video w-full'
                }`}
              >
                {/* Video Stream Layer (non-interactive so YouTube chrome/share/links never leak) */}
                <div
                  className={`relative overflow-hidden ${
                    isFullscreen && isPortrait
                      ? 'h-full aspect-[9/16]'
                      : 'w-full h-full'
                  }`}
                >
                  <div
                    ref={mountRef}
                    className={`w-full h-full pointer-events-none transition-opacity duration-500 ${
                      started && !hasError ? 'opacity-100' : 'opacity-0'
                    }`}
                  />

                  {/* Subtle top & bottom velvet vignettes masking any edge artifacts */}
                  {started && !hasError && (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(6,21,15,0.45) 0%, transparent 18%, transparent 76%, rgba(6,21,15,0.88) 100%)',
                      }}
                    />
                  )}

                  {/* Click-to-play/pause surface when active */}
                  {started && !hasError && (
                    <button
                      id="custom-player-surface-btn"
                      type="button"
                      onClick={handleTogglePlayPause}
                      aria-label={isPlaying ? 'Pause film' : 'Play film'}
                      className="absolute inset-0 z-10 w-full h-full cursor-pointer focus:outline-none"
                    />
                  )}

                  {/* Paused / Ended Frosted Overlay (completely hides YouTube's pause/end recommendations) */}
                  {started && (isPaused || isEnded) && !hasError && (
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      aria-label={isEnded ? 'Replay film' : 'Resume film'}
                      className="absolute inset-0 z-20 bg-night/65 backdrop-blur-[3px] flex flex-col items-center justify-center px-4 transition-opacity"
                    >
                      <span className="w-16 h-16 rounded-full border border-brass/80 bg-night/80 grid place-items-center text-champagne shadow-[0_12px_36px_rgba(0,0,0,0.7)] hover:scale-105 transition-transform">
                        {isEnded ? (
                          <svg
                            viewBox="0 0 24 24"
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          >
                            <path
                              d="M4 12a8 8 0 1 0 2.34-5.66L4 8.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M4 4v4.7h4.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            className="w-7 h-7 ml-0.5"
                            fill="currentColor"
                          >
                            <path d="M8 5.5v13l11-6.5-11-6.5z" />
                          </svg>
                        )}
                      </span>
                      <span className="mt-3 serif italic text-2xl text-ivory">
                        {isEnded ? 'Watch again' : 'Paused · Tap to resume'}
                      </span>
                    </button>
                  )}

                  {/* Graceful Error Fallback */}
                  {started && hasError && (
                    <div className="absolute inset-0 z-20 bg-night/90 flex flex-col items-center justify-center px-6 text-center">
                      <p className="serif text-2xl text-ivory">
                        Unable to stream inside embedded frame
                      </p>
                      <p className="mt-2 text-xs text-cream/70 leading-relaxed">
                        This browser or network restricted inline playback. You
                        can watch directly in YouTube below.
                      </p>
                      <a
                        href={parsed.watchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex items-center gap-2 rounded-full border border-brass/60 bg-brass/15 px-5 py-2 text-xs tracking-[0.2em] uppercase text-champagne hover:bg-brass hover:text-night transition"
                      >
                        Watch on YouTube ↗
                      </a>
                    </div>
                  )}

                  {/* Initial Curtain & 1080x1920 Portrait Cover */}
                  {!started && (
                    <button
                      id="film-curtain-play-btn"
                      type="button"
                      onClick={handleStartFilm}
                      aria-label="Play birthday film"
                      className="group absolute inset-0 z-30 w-full h-full block focus:outline-none"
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

                      <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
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

                      <div className="absolute inset-x-0 bottom-0 pb-6 pt-12 px-4 bg-gradient-to-t from-night via-night/80 to-transparent">
                        <span className="block serif italic text-2xl text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                          Begin the film
                        </span>
                        <span className="mt-1 block text-[10px] tracking-[0.26em] uppercase text-champagne/90">
                          HD 1080p Portrait · Tap to Play
                        </span>
                      </div>
                    </button>
                  )}

                  {/* Custom Website-Native Control Bar (zero YouTube share/fullscreen/gear clutter) */}
                  {started && !hasError && (
                    <div
                      className="absolute inset-x-0 bottom-0 z-30 px-3.5 pb-3 pt-8 bg-gradient-to-t from-night/95 via-night/75 to-transparent"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Custom brass seek slider */}
                      <div className="relative h-4 flex items-center">
                        <div className="w-full h-1 rounded-full bg-ivory/20 overflow-hidden">
                          <div
                            className="h-full bg-brass transition-[width] duration-150"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <input
                          id="custom-player-seek"
                          type="range"
                          min={0}
                          max={Math.max(duration, 1)}
                          step={0.1}
                          value={currentTime}
                          onChange={handleSeek}
                          aria-label="Seek video timeline"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-2 text-ivory">
                        <div className="flex items-center gap-2.5">
                          <button
                            id="custom-player-play-toggle"
                            type="button"
                            onClick={handleTogglePlayPause}
                            aria-label={isPlaying ? 'Pause' : 'Play'}
                            className="w-7 h-7 rounded-full border border-brass/40 bg-night/70 grid place-items-center text-champagne hover:bg-brass hover:text-night transition"
                          >
                            {isPlaying ? (
                              <svg
                                viewBox="0 0 24 24"
                                className="w-3.5 h-3.5"
                                fill="currentColor"
                              >
                                <rect x="6" y="5" width="4" height="14" rx="1" />
                                <rect x="14" y="5" width="4" height="14" rx="1" />
                              </svg>
                            ) : (
                              <svg
                                viewBox="0 0 24 24"
                                className="w-3.5 h-3.5 ml-0.5"
                                fill="currentColor"
                              >
                                <path d="M8 5.5v13l11-6.5-11-6.5z" />
                              </svg>
                            )}
                          </button>

                          <button
                            id="custom-player-mute-toggle"
                            type="button"
                            onClick={handleToggleMute}
                            aria-label={isMuted ? 'Unmute' : 'Mute'}
                            className="w-7 h-7 rounded-full border border-brass/30 bg-night/70 grid place-items-center text-cream/85 hover:border-brass hover:text-champagne transition"
                          >
                            <svg
                              viewBox="0 0 20 20"
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                            >
                              {isMuted ? (
                                <>
                                  <path
                                    d="M3 8v4h3l4 3V5L6 8H3z"
                                    fill="currentColor"
                                    stroke="none"
                                  />
                                  <path
                                    d="M13.5 7.5l4 5m0-5l-4 5"
                                    strokeLinecap="round"
                                  />
                                </>
                              ) : (
                                <>
                                  <path
                                    d="M3 8v4h3l4 3V5L6 8H3z"
                                    fill="currentColor"
                                    stroke="none"
                                  />
                                  <path
                                    d="M13.5 7.2a4.2 4.2 0 010 5.6"
                                    strokeLinecap="round"
                                  />
                                </>
                              )}
                            </svg>
                          </button>

                          <span className="text-[10px] tracking-[0.14em] tabular-nums text-cream/80">
                            {formatTime(currentTime)} / {formatTime(duration)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full border border-brass/35 bg-night/75 text-[9px] tracking-[0.2em] uppercase text-champagne">
                            HD
                          </span>

                          <button
                            id="custom-player-fullscreen"
                            type="button"
                            onClick={handleToggleFullscreen}
                            aria-label={
                              isFullscreen
                                ? 'Exit fullscreen'
                                : 'Enter fullscreen'
                            }
                            className="w-7 h-7 rounded-full border border-brass/30 bg-night/70 grid place-items-center text-cream/85 hover:border-brass hover:text-champagne transition"
                          >
                            <svg
                              viewBox="0 0 20 20"
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                            >
                              <path
                                d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Clean external YouTube link strictly below the player */}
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
                      setStarted(false);
                      setIsPlaying(false);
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
                        setStarted(false);
                        setIsPlaying(false);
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
