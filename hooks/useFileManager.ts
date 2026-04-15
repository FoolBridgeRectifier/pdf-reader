import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useLibraryStore } from '../store/libraryStore';
import { useSettingsStore } from '../store/settingsStore';
import {
  scanDirectory,
  importFiles,
  deleteFile,
  renameFile,
  pickLibraryFolder,
} from '../utils/fileManager';

export function useFileManager() {
  const { books, setBooks, addBook, removeBooks, renameBook } = useLibraryStore();
  const { libraryPath, setAppSetting } = useSettingsStore();
  const [isScanning, setIsScanning] = useState(false);
  const [renameTarget, setRenameTarget] = useState<string | null>(null);

  const scanLibrary = useCallback(async () => {
    if (!libraryPath) return;
    setIsScanning(true);
    try {
      const found = await scanDirectory(libraryPath);
      setBooks(found);
    } finally {
      setIsScanning(false);
    }
  }, [libraryPath, setBooks]);

  const pickFolder = useCallback(async () => {
    const path = await pickLibraryFolder();
    if (path) {
      setAppSetting('libraryPath', path);
      setIsScanning(true);
      try {
        const found = await scanDirectory(path);
        setBooks(found);
      } finally {
        setIsScanning(false);
      }
    }
  }, [setAppSetting, setBooks]);

  const importBook = useCallback(async () => {
    const imported = await importFiles();
    for (const book of imported) {
      addBook(book);
    }
  }, [addBook]);

  const deleteSelected = useCallback(
    async (ids: string[]) => {
      const targets = books.filter((b) => ids.includes(b.id));
      return new Promise<void>((resolve) => {
        Alert.alert(
          'Delete Files',
          `Delete ${targets.length} file${targets.length !== 1 ? 's' : ''}?`,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve() },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                await Promise.all(targets.map((b) => deleteFile(b.path)));
                removeBooks(ids);
                resolve();
              },
            },
          ]
        );
      });
    },
    [books, removeBooks]
  );

  const renameSelected = useCallback(
    async (id: string, newName: string) => {
      const book = books.find((b) => b.id === id);
      if (!book) return;
      const newPath = await renameFile(book.path, newName);
      if (newPath) {
        renameBook(id, newName.endsWith(`.${book.type}`) ? newName : `${newName}.${book.type}`);
      } else {
        Alert.alert('Error', 'Could not rename file.');
      }
    },
    [books, renameBook]
  );

  return {
    books,
    libraryPath,
    isScanning,
    renameTarget,
    setRenameTarget,
    scanLibrary,
    pickFolder,
    importBook,
    deleteSelected,
    renameSelected,
  };
}
