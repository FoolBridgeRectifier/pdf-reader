import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface BookFile {
  id: string;
  name: string;
  path: string;
  type: 'pdf' | 'epub';
  size: number;
  modifiedAt: number;
  // Reading progress
  lastPosition?: number;    // Page number (PDF) or CFI (EPUB)
  totalPages?: number;
  progressPercent?: number;
  // Metadata
  title?: string;
  author?: string;
  coverUri?: string;
}

interface LibraryStore {
  books: BookFile[];
  selectedIds: Set<string>;
  isSelectionMode: boolean;
  sortBy: 'name' | 'date' | 'size';
  sortAscending: boolean;

  setBooks: (books: BookFile[]) => void;
  addBook: (book: BookFile) => void;
  removeBooks: (ids: string[]) => void;
  renameBook: (id: string, newName: string) => void;
  updateBookProgress: (id: string, progress: Partial<BookFile>) => void;

  toggleSelection: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  setSelectionMode: (enabled: boolean) => void;

  setSortBy: (sort: 'name' | 'date' | 'size') => void;
  setSortAscending: (asc: boolean) => void;
}

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set, get) => ({
      books: [],
      selectedIds: new Set(),
      isSelectionMode: false,
      sortBy: 'name',
      sortAscending: true,

      setBooks: (books) => set({ books }),

      addBook: (book) =>
        set((state) => ({
          books: [...state.books.filter((b) => b.id !== book.id), book],
        })),

      removeBooks: (ids) =>
        set((state) => ({
          books: state.books.filter((b) => !ids.includes(b.id)),
          selectedIds: new Set(),
          isSelectionMode: false,
        })),

      renameBook: (id, newName) =>
        set((state) => ({
          books: state.books.map((b) =>
            b.id === id ? { ...b, name: newName } : b
          ),
        })),

      updateBookProgress: (id, progress) =>
        set((state) => ({
          books: state.books.map((b) =>
            b.id === id ? { ...b, ...progress } : b
          ),
        })),

      toggleSelection: (id) =>
        set((state) => {
          const next = new Set(state.selectedIds);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return { selectedIds: next };
        }),

      selectAll: () =>
        set((state) => ({
          selectedIds: new Set(state.books.map((b) => b.id)),
        })),

      clearSelection: () =>
        set({ selectedIds: new Set(), isSelectionMode: false }),

      setSelectionMode: (enabled) =>
        set((state) => ({
          isSelectionMode: enabled,
          selectedIds: enabled ? state.selectedIds : new Set(),
        })),

      setSortBy: (sortBy) => set({ sortBy }),
      setSortAscending: (sortAscending) => set({ sortAscending }),
    }),
    {
      name: 'library',
      storage: createJSONStorage(() => AsyncStorage),
      // Sets can't be serialized by default; convert to/from array
      partialize: (state) => ({
        books: state.books,
        sortBy: state.sortBy,
        sortAscending: state.sortAscending,
      }),
    }
  )
);
