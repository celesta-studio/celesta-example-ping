export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

/**
 * Centered YouTube Shorts safe bounds (horizontally centered at x = 540, width = 920,
 * matching Episode 1's proven layout; subtitles & critical HUD stay well clear of Shorts UI).
 */
export const SAFE = {
  left: 80,
  right: 1000,
  top: 148,
  bottom: 1648,
  width: 920,
  height: 1500,
  cx: 540,
  cy: 898,
} as const;

export const FONTS = {
  /** Monospace for 1983 CRT terminals, ASCII packet diagrams, and C code listings */
  mono: ['IBM Plex Mono', 'Noto Sans JP'] as const,
  latin: 'IBM Plex Mono',
  /** Editorial Latin Serif for technical documents (RFC 792 prose, RFC 1208, Jargon File) */
  docSerif: 'IBM Plex Serif',
  docItalic: 'IBM Plex Serif Italic',
  /** Cursive handwriting font for personal letters & Mike Muuss's personal essay */
  cursive: 'Dancing Script',
  /** Japanese sans-serif for subtitles, Q-cards, and Japanese headings */
  sans: ['Noto Sans JP', 'Inter'] as const,
} as const;

export const COLORS = {
  // 1983 CRT Phosphor Terminal
  crtBg: '#060D08',
  crtSurface: '#0B1710',
  crtBorder: '#245938',
  phosphor: '#4BFF88',
  phosphorBright: '#DDFEE8',
  phosphorMuted: '#78D49A',
  phosphorGrid: '#133220',
  terminalRed: '#FF5C54',
  terminalAmber: '#FFD166',

  // Fanfold Continuous Paper (ミシン目付き連続用紙)
  paperBg: '#F4EFE2',
  paperGreenbar: '#E4EED8',
  paperMargin: '#E9E2D1',
  paperHole: '#262B27',
  paperRule: '#B6C4AA',
  ink: '#111512',
  inkMuted: '#1E2620',
  stampRed: '#B5261B',
  kernelBlue: '#14447A',
  kernelTint: '#D9E8F7',

  // Sticky note / Highlight
  stickyBg: '#F6E07A',
  stickyBorder: '#B89B2D',
  highlighter: '#FDE047',

  // Circular Sonar Scope
  sonarBg: '#030A07',
  sonarRing: '#17543A',
  sonarSweep: '#3DF59A',
  sonarBlip: '#E6FFF1',

  // Subtitle / HUD (no speaker nameplates; speaker differentiated by placard ground & accent)
  hudBg: '#0B140EF5',
  hudBorder: '#3DF59A66',
  hudText: '#F4FAF6',
} as const;

/**
 * Optical centering nudge for Japanese centered text ending in full-width punctuation.
 */
export function opticalCenterX(text: string, baseX: number, fontSize: number): number {
  if (/[、。！？…」』）]$/.test(text.trim())) {
    return baseX + Math.round(fontSize * 0.22);
  }
  return baseX;
}
