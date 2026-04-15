import { create } from 'zustand';
import { BookFile } from './libraryStore';

export interface TocEntry {
  id: string;
  title: string;
  href: string;
  level: number;
  children?: TocEntry[];
}

interface ReaderStore {
  currentBook: BookFile | null;
  currentPage: number;
  totalPages: number;
  progress: number; // 0-1
  currentCfi: string | null; // EPUB CFI
  isLoading: boolean;

  // UI overlay state
  showOverlay: boolean;
  showToc: boolean;
  showSettings: boolean;
  showSearch: boolean;

  // TOC
  toc: TocEntry[];
  currentTocId: string | null;

  // Search
  searchQuery: string;
  searchResults: Array<{ id: string; text: string; location: string | number }>;

  // Full extracted text for TTS (chunked by paragraph)
  extractedText: string[];

  setCurrentBook: (book: BookFile | null) => void;
  setPage: (page: number, total?: number) => void;
  setProgress: (progress: number) => void;
  setCurrentCfi: (cfi: string) => void;
  setLoading: (loading: boolean) => void;

  toggleOverlay: () => void;
  setShowToc: (show: boolean) => void;
  setShowSettings: (show: boolean) => void;
  setShowSearch: (show: boolean) => void;

  setToc: (toc: TocEntry[]) => void;
  setCurrentTocId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: ReaderStore['searchResults']) => void;
  setExtractedText: (paragraphs: string[]) => void;
  reset: () => void;
}

export const useReaderStore = create<ReaderStore>((set, get) => ({
  currentBook: null,
  currentPage: 1,
  totalPages: 0,
  progress: 0,
  currentCfi: null,
  isLoading: true,
  showOverlay: true,
  showToc: false,
  showSettings: false,
  showSearch: false,
  toc: [],
  currentTocId: null,
  searchQuery: '',
  searchResults: [],
  extractedText: [],

  setCurrentBook: (book) => set({ currentBook: book }),
  setPage: (page, total) =>
    set((state) => ({
      currentPage: page,
      totalPages: total ?? state.totalPages,
      progress: total ? page / total : state.progress,
    })),
  setProgress: (progress) => set({ progress }),
  setCurrentCfi: (cfi) => set({ currentCfi: cfi }),
  setLoading: (loading) => set({ isLoading: loading }),

  toggleOverlay: () => set((state) => ({ showOverlay: !state.showOverlay })),
  setShowToc: (show) =>
    set({ showToc: show, showSettings: false, showSearch: false }),
  setShowSettings: (show) =>
    set({ showSettings: show, showToc: false, showSearch: false }),
  setShowSearch: (show) =>
    set({ showSearch: show, showToc: false, showSettings: false }),

  setToc: (toc) => set({ toc }),
  setCurrentTocId: (id) => set({ currentTocId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  setExtractedText: (paragraphs) => set({ extractedText: paragraphs }),
  reset: () =>
    set({
      currentBook: null,
      currentPage: 1,
      totalPages: 0,
      progress: 0,
      currentCfi: null,
      isLoading: true,
      showOverlay: true,
      showToc: false,
      showSettings: false,
      showSearch: false,
      toc: [],
      currentTocId: null,
      searchQuery: '',
      searchResults: [],
      extractedText: [],
    }),
}));
