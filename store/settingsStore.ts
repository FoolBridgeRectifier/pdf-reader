import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  PageFlow,
  ReaderTheme,
  TextAlign,
  ELEVENLABS_VOICES,
  ELEVENLABS_MODELS,
} from '../constants/theme';

interface ReaderSettings {
  // Typography
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  paragraphSpacing: number;
  textAlign: TextAlign;
  // Layout
  pageMargin: number;
  pageFlow: PageFlow;
  // Theme
  readerTheme: ReaderTheme;
  // TTS
  ttsEnabled: boolean;
  ttsVoiceId: string;
  ttsModelId: string;
  ttsStability: number;      // 0-1: higher = more stable/monotone
  ttsSimilarityBoost: number; // 0-1: higher = more like original voice
  ttsStyle: number;           // 0-1: higher = more expressive/emotional
  ttsSpeed: number;           // 0.5-2.0
  elevenLabsApiKey: string;
}

interface AppSettings {
  libraryPath: string;
  darkMode: boolean;
}

interface SettingsStore extends ReaderSettings, AppSettings {
  setReaderSetting: <K extends keyof ReaderSettings>(key: K, value: ReaderSettings[K]) => void;
  setAppSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  resetReaderSettings: () => void;
}

const DEFAULT_READER_SETTINGS: ReaderSettings = {
  fontFamily: 'Georgia',
  fontSize: 18,
  lineHeight: 1.6,
  paragraphSpacing: 16,
  textAlign: 'left',
  pageMargin: 20,
  pageFlow: 'paged',
  readerTheme: 'light',
  ttsEnabled: false,
  ttsVoiceId: ELEVENLABS_VOICES[0].id,
  ttsModelId: ELEVENLABS_MODELS[0].id,
  ttsStability: 0.3,        // Lower = more expressive
  ttsSimilarityBoost: 0.75,
  ttsStyle: 0.6,            // Higher = more emotional expression
  ttsSpeed: 1.0,
  elevenLabsApiKey: '',
};

const DEFAULT_APP_SETTINGS: AppSettings = {
  libraryPath: '',
  darkMode: true,
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_READER_SETTINGS,
      ...DEFAULT_APP_SETTINGS,

      setReaderSetting: (key, value) =>
        set((state) => ({ ...state, [key]: value })),

      setAppSetting: (key, value) =>
        set((state) => ({ ...state, [key]: value })),

      resetReaderSettings: () =>
        set((state) => ({ ...state, ...DEFAULT_READER_SETTINGS })),
    }),
    {
      name: 'reader-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
