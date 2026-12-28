export interface ParsedYouTubeVideo {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
  isShorts: boolean;
  portraitThumbnailUrl: string;
  hdThumbnailUrl: string;
  fallbackThumbnailUrl: string;
}

const ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Parses standard YouTube watch links, youtu.be short links, Shorts, Live,
 * embed URLs, or bare 11-character video IDs into a clean HD embed payload.
 */
export function parseYouTubeUrl(raw: string): ParsedYouTubeVideo | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let videoId = '';
  let isShorts = false;

  if (ID_PATTERN.test(trimmed)) {
    videoId = trimmed;
  } else {
    try {
      const normalized = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      const url = new URL(normalized);
      const host = url.hostname.replace(/^www\./, '').toLowerCase();

      if (host === 'youtu.be') {
        videoId = url.pathname.split('/').filter(Boolean)[0] || '';
      } else if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'music.youtube.com' ||
        host === 'youtube-nocookie.com'
      ) {
        const vParam = url.searchParams.get('v');
        if (vParam && ID_PATTERN.test(vParam)) {
          videoId = vParam;
        } else {
          const segments = url.pathname.split('/').filter(Boolean);
          const prefixIdx = segments.findIndex((s) =>
            ['embed', 'shorts', 'live', 'v'].includes(s)
          );
          if (prefixIdx !== -1 && segments[prefixIdx + 1]) {
            videoId = segments[prefixIdx + 1];
            if (segments[prefixIdx] === 'shorts') {
              isShorts = true;
            }
          }
        }
      }
    } catch {
      return null;
    }
  }

  if (!ID_PATTERN.test(videoId)) return null;

  return {
    videoId,
    isShorts,
    embedUrl: `https://www.youtube.com/embed/${videoId}?controls=0&disablekb=1&fs=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&vq=hd1080&hd=1&enablejsapi=1`,
    watchUrl: isShorts
      ? `https://www.youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`,
    portraitThumbnailUrl: `https://i.ytimg.com/vi/${videoId}/oar2.jpg`,
    hdThumbnailUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    fallbackThumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

export interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  setPlaybackQuality: (quality: string) => void;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: {
          data: number;
          target: YTPlayerInstance;
        }) => void;
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTGlobal> | null = null;

export function loadYouTubeIframeApi(): Promise<YTGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTGlobal>((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube API failed to initialize'));
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => reject(new Error('Failed to load YouTube API'));
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
