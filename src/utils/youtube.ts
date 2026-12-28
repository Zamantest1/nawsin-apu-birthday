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
    embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&vq=hd1080&hd=1&enablejsapi=1`,
    watchUrl: isShorts
      ? `https://www.youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`,
    portraitThumbnailUrl: `https://i.ytimg.com/vi/${videoId}/oar2.jpg`,
    hdThumbnailUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    fallbackThumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}
