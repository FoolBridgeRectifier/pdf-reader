export const COLORS = {
  // App chrome
  primary: '#4F8EF7',
  background: '#0f0f1a',
  surface: '#1a1a2e',
  surfaceElevated: '#252540',
  border: '#2a2a4a',
  text: '#e8e8f0',
  textMuted: '#8888aa',

  // Reader themes
  readerLight: {
    background: '#FFFEF7',
    text: '#1a1a1a',
    surface: '#F5F4EC',
  },
  readerSepia: {
    background: '#F3ECD8',
    text: '#3B2F1A',
    surface: '#EDE5CA',
  },
  readerDark: {
    background: '#1C1C1E',
    text: '#E5E5EA',
    surface: '#2C2C2E',
  },
  readerAmoled: {
    background: '#000000',
    text: '#CCCCCC',
    surface: '#111111',
  },

  // Highlight
  highlight: 'rgba(255, 220, 0, 0.45)',
  highlightBorder: 'rgba(255, 200, 0, 0.8)',

  // Status
  danger: '#FF3B30',
  success: '#34C759',
  warning: '#FF9500',
};

export const FONTS = {
  system: 'System',
  serif: 'Georgia',
  sansSerif: 'Helvetica Neue',
  mono: 'Courier New',
};

export const FONT_SIZES = [12, 14, 16, 18, 20, 22, 24, 26, 28, 32];

export const LINE_HEIGHTS = [1.2, 1.4, 1.6, 1.8, 2.0, 2.4];

export const READER_THEMES = ['light', 'sepia', 'dark', 'amoled'] as const;
export type ReaderTheme = typeof READER_THEMES[number];

export const TEXT_ALIGNS = ['left', 'justify', 'center', 'right'] as const;
export type TextAlign = typeof TEXT_ALIGNS[number];

export const PAGE_FLOWS = ['continuous', 'paged'] as const;
export type PageFlow = typeof PAGE_FLOWS[number];

// ElevenLabs voices with emotional range
export const ELEVENLABS_VOICES = [
  { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam', description: 'Deep, warm narrator' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella', description: 'Expressive, dramatic' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli', description: 'Cheerful, emotional' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh', description: 'Calm storyteller' },
  { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold', description: 'Gravelly, intense' },
  { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel', description: 'British, authoritative' },
] as const;

export const ELEVENLABS_MODELS = [
  { id: 'eleven_turbo_v2_5', name: 'Turbo v2.5', description: 'Fast, emotional (recommended)' },
  { id: 'eleven_multilingual_v2', name: 'Multilingual v2', description: 'Highest quality' },
  { id: 'eleven_turbo_v2', name: 'Turbo v2', description: 'Fast, low latency' },
] as const;
