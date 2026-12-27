export interface ParsedYouTubeVideo {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
  thumbnailUrl: string;
}

const ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Parses standard YouTube watch links, youtu.be short links, Shorts, Live,
 * embed URLs, or bare 11-character video IDs into a clean embed payload.
 */
export function parseYouTubeUrl(raw: string): ParsedYouTubeVideo | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let videoId = '';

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
    embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&enablejsapi=1`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}
