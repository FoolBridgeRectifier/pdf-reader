import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import { BookFile } from '../store/libraryStore';

export const SUPPORTED_EXTENSIONS = ['pdf', 'epub'] as const;
export type SupportedExtension = typeof SUPPORTED_EXTENSIONS[number];

function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? '';
}

function isSupportedFile(filename: string): boolean {
  return SUPPORTED_EXTENSIONS.includes(
    getFileExtension(filename) as SupportedExtension
  );
}

function pathToId(path: string): string {
  // Stable ID based on file path
  return path.replace(/[^a-zA-Z0-9]/g, '_');
}

export async function scanDirectory(dirPath: string): Promise<BookFile[]> {
  try {
    const entries = await FileSystem.readDirectoryAsync(dirPath);
    const books: BookFile[] = [];

    for (const entry of entries) {
      if (!isSupportedFile(entry)) continue;

      const fullPath = `${dirPath}/${entry}`;
      try {
        const info = await FileSystem.getInfoAsync(fullPath);
        if (!info.exists || info.isDirectory) continue;

        const ext = getFileExtension(entry) as 'pdf' | 'epub';
        books.push({
          id: pathToId(fullPath),
          name: entry,
          path: fullPath,
          type: ext,
          size: info.size ?? 0,
          modifiedAt: info.modificationTime ?? Date.now(),
        });
      } catch {
        // Skip unreadable files
      }
    }

    return books;
  } catch {
    return [];
  }
}

export async function pickLibraryFolder(): Promise<string | null> {
  // On Android/iOS we use DocumentPicker to pick a folder
  // expo-document-picker doesn't support folder picking directly,
  // so we use a known directory approach
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: false,
    });

    if (result.canceled || !result.assets?.length) return null;

    // Return the directory of the picked file as the library root
    const filePath = result.assets[0].uri;
    const lastSlash = filePath.lastIndexOf('/');
    return filePath.substring(0, lastSlash);
  } catch {
    return null;
  }
}

export async function importFiles(): Promise<BookFile[]> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'application/epub+zip'],
      multiple: true,
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.length) return [];

    const books: BookFile[] = [];
    for (const asset of result.assets) {
      const ext = getFileExtension(asset.name) as 'pdf' | 'epub';
      books.push({
        id: pathToId(asset.uri),
        name: asset.name,
        path: asset.uri,
        type: ext,
        size: asset.size ?? 0,
        modifiedAt: Date.now(),
      });
    }
    return books;
  } catch {
    return [];
  }
}

export async function deleteFile(path: string): Promise<boolean> {
  try {
    await FileSystem.deleteAsync(path, { idempotent: true });
    return true;
  } catch {
    return false;
  }
}

export async function renameFile(
  oldPath: string,
  newName: string
): Promise<string | null> {
  try {
    const dirPath = oldPath.substring(0, oldPath.lastIndexOf('/'));
    const ext = getFileExtension(oldPath);
    const sanitized = newName.replace(/[/\\:*?"<>|]/g, '_');
    const newNameWithExt = sanitized.endsWith(`.${ext}`)
      ? sanitized
      : `${sanitized}.${ext}`;
    const newPath = `${dirPath}/${newNameWithExt}`;
    await FileSystem.moveAsync({ from: oldPath, to: newPath });
    return newPath;
  } catch {
    return null;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
