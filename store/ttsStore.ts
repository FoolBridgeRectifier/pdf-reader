import { create } from 'zustand';

export interface SentenceChunk {
  id: string;
  text: string;
  startChar: number;
  endChar: number;
  paragraphIndex: number;
}

export interface WordTiming {
  word: string;
  startTime: number; // seconds
  endTime: number;
}

export interface SentenceTiming {
  sentenceId: string;
  startTime: number;
  endTime: number;
  wordTimings: WordTiming[];
}

type TTSStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

interface TTSStore {
  status: TTSStatus;
  error: string | null;

  // Current content
  sentences: SentenceChunk[];
  currentSentenceIndex: number;
  currentSentenceId: string | null;

  // Audio timing
  sentenceTimings: SentenceTiming[];
  currentAudioTime: number; // seconds

  // Highlight
  highlightedSentenceId: string | null;

  // Actions
  setStatus: (status: TTSStatus) => void;
  setError: (error: string | null) => void;
  setSentences: (sentences: SentenceChunk[]) => void;
  setCurrentSentenceIndex: (index: number) => void;
  setHighlightedSentenceId: (id: string | null) => void;
  appendSentenceTiming: (timing: SentenceTiming) => void;
  setCurrentAudioTime: (time: number) => void;
  reset: () => void;
  stop: () => void;
}

export const useTTSStore = create<TTSStore>((set, get) => ({
  status: 'idle',
  error: null,
  sentences: [],
  currentSentenceIndex: 0,
  currentSentenceId: null,
  sentenceTimings: [],
  currentAudioTime: 0,
  highlightedSentenceId: null,

  setStatus: (status) => set({ status }),
  setError: (error) => set({ error, status: error ? 'error' : get().status }),
  setSentences: (sentences) => set({ sentences, currentSentenceIndex: 0 }),
  setCurrentSentenceIndex: (index) =>
    set((state) => ({
      currentSentenceIndex: index,
      currentSentenceId: state.sentences[index]?.id ?? null,
    })),
  setHighlightedSentenceId: (id) => set({ highlightedSentenceId: id }),
  appendSentenceTiming: (timing) =>
    set((state) => ({
      sentenceTimings: [...state.sentenceTimings, timing],
    })),
  setCurrentAudioTime: (time) => set({ currentAudioTime: time }),
  reset: () =>
    set({
      status: 'idle',
      error: null,
      sentences: [],
      currentSentenceIndex: 0,
      currentSentenceId: null,
      sentenceTimings: [],
      currentAudioTime: 0,
      highlightedSentenceId: null,
    }),
  stop: () =>
    set({
      status: 'idle',
      highlightedSentenceId: null,
      currentAudioTime: 0,
    }),
}));
