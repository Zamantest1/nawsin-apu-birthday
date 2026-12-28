// Paste any YouTube link (watch?v=..., youtu.be/..., shorts/..., or embed URL) here:
export const YOUTUBE_VIDEO_URL =
  'https://youtube.com/shorts/ONMSiOq92XU?si=lWZ5sjIgJCYdRK-y';
export const YOUTUBE_VIDEO_ORIENTATION: 'portrait' | 'landscape' = 'portrait';

export interface KeepsakeNote {
  numeral: string;
  label: string;
  title: string;
  teaser: string;
  letter: string;
}

export interface PhotoMemory {
  file: string;
  frame: string;
  caption: string;
  subcaption: string;
  span?: 'tall' | 'standard';
}

export const STORY_CONFIG = {
  recipientShort: 'Nawsin Apu',
  recipientFull: 'Nawsin Tasnim Rahman',
  birthDateLabel: 'Monday, 28 December 1998',
  birthDateline: '28 · XII · 1998',
  birthCity: 'Rajshahi, Bangladesh',
  yearsCount: 28,
  daysCount: 10227,
  birthYear: 1998,
  signOff: 'With all our love, always',
  editionFooter: '28 DECEMBER 1998 · RAJSHAHI TO EVERYWHERE AFTER',

  keepsakeNotes: [
    {
      numeral: 'I',
      label: 'Calm Mornings',
      title: 'The gentle pace you carry',
      teaser: 'Tap to unseal this note',
      letter:
        'May your mornings begin unhurried and warm — like the first quiet sip of tea while winter mist lifts from the hills, before the world asks anything of you.',
    },
    {
      numeral: 'II',
      label: 'Quiet Warmth',
      title: 'How you soften a room',
      teaser: 'Tap to unseal this note',
      letter:
        'Some people speak loudly to be remembered; you simply care steadily. In small gestures and ordinary afternoons, you make everyone around you feel looked after.',
    },
    {
      numeral: 'III',
      label: 'Year Twenty-Eight',
      title: 'Light, returned to you',
      teaser: 'Tap to unseal this note',
      letter:
        'May every path you walk in this twenty-eighth year lead somewhere kind — bringing good health, honest laughter, and the same warmth you give so freely.',
    },
  ] as KeepsakeNote[],

  photos: [
    {
      file: 'photo-02.webp',
      frame: 'Frame 01',
      caption: 'That unmistakable smile',
      subcaption: 'Unforced, sunlit, and instantly familiar.',
      span: 'tall',
    },
    {
      file: 'photo-03.webp',
      frame: 'Frame 02',
      caption: 'Pure, quiet joy',
      subcaption: 'A moment caught mid-laughter.',
      span: 'tall',
    },
    {
      file: 'photo-04.webp',
      frame: 'Frame 03',
      caption: 'Colour always suits you',
      subcaption: 'Warm tones and effortless grace.',
      span: 'standard',
    },
    {
      file: 'photo-05.webp',
      frame: 'Frame 04',
      caption: 'In the soft afternoon light',
      subcaption: 'Where time seems to slow down.',
      span: 'standard',
    },
    {
      file: 'photo-06.webp',
      frame: 'Frame 05',
      caption: 'A favourite portrait',
      subcaption: 'The kind worth framing twice.',
      span: 'standard',
    },
    {
      file: 'photo-07.webp',
      frame: 'Frame 06',
      caption: 'Soft and bright',
      subcaption: 'Calm presence in every frame.',
      span: 'standard',
    },
    {
      file: 'photo-08.webp',
      frame: 'Frame 07',
      caption: 'Among the green',
      subcaption: 'Still air, quiet leaves, open sky.',
      span: 'tall',
    },
    {
      file: 'photo-09.webp',
      frame: 'Frame 08',
      caption: 'A beautiful day kept close',
      subcaption: 'Twenty-eight years of making days brighter.',
      span: 'tall',
    },
  ] as PhotoMemory[],
};
