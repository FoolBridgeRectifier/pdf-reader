import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Platform,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLibraryStore } from '../store/libraryStore';
import { useFileManager } from '../hooks/useFileManager';
import { BookItem } from '../components/library/BookItem';
import { SelectionBar } from '../components/library/SelectionBar';
import { RenameModal } from '../components/library/RenameModal';
import { COLORS } from '../constants/theme';

export default function LibraryScreen() {
  const {
    books,
    selectedIds,
    isSelectionMode,
    sortBy,
    sortAscending,
    toggleSelection,
    selectAll,
    clearSelection,
    setSelectionMode,
    setSortBy,
  } = useLibraryStore();

  const {
    libraryPath,
    isScanning,
    renameTarget,
    setRenameTarget,
    scanLibrary,
    pickFolder,
    importBook,
    deleteSelected,
    renameSelected,
  } = useFileManager();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Initial scan when library path is set
  useEffect(() => {
    if (libraryPath) scanLibrary();
  }, [libraryPath]);

  const filteredBooks = books
    .filter((b) =>
      !searchQuery || b.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'date') cmp = b.modifiedAt - a.modifiedAt;
      else if (sortBy === 'size') cmp = b.size - a.size;
      return sortAscending ? cmp : -cmp;
    });

  const selectedCount = selectedIds.size;
  const renameTargetBook = renameTarget
    ? books.find((b) => b.id === renameTarget)
    : null;

  const handleBookPress = (bookId: string) => {
    if (isSelectionMode) {
      toggleSelection(bookId);
    } else {
      router.push(`/reader/${bookId}`);
    }
  };

  const handleBookLongPress = (bookId: string) => {
    setSelectionMode(true);
    toggleSelection(bookId);
  };

  const handleRename = () => {
    if (selectedCount === 1) {
      const id = [...selectedIds][0];
      setRenameTarget(id);
    }
  };

  const handleDelete = async () => {
    await deleteSelected([...selectedIds]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      {isSelectionMode ? (
        <SelectionBar
          selectedCount={selectedCount}
          totalCount={filteredBooks.length}
          onSelectAll={selectAll}
          onDelete={handleDelete}
          onRename={handleRename}
          onCancel={clearSelection}
        />
      ) : (
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Library</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => setShowSearch(!showSearch)}
            >
              <Ionicons name="search" size={22} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={importBook}>
              <Ionicons name="add-circle-outline" size={24} color={COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => router.push('/settings')}
            >
              <Ionicons name="settings-outline" size={22} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Search bar */}
      {showSearch && (
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search books…"
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Sort bar */}
      {!isSelectionMode && (
        <View style={styles.sortBar}>
          <Text style={styles.bookCount}>
            {filteredBooks.length} {filteredBooks.length === 1 ? 'book' : 'books'}
          </Text>
          <View style={styles.sortBtns}>
            {(['name', 'date', 'size'] as const).map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.sortBtn, sortBy === s && styles.sortBtnActive]}
                onPress={() => setSortBy(s)}
              >
                <Text
                  style={[styles.sortBtnText, sortBy === s && styles.sortBtnTextActive]}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Book list */}
      {filteredBooks.length === 0 ? (
        <EmptyState
          hasLibrary={!!libraryPath}
          isScanning={isScanning}
          onPickFolder={pickFolder}
          onImport={importBook}
        />
      ) : (
        <FlatList
          data={filteredBooks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookItem
              book={item}
              isSelected={selectedIds.has(item.id)}
              isSelectionMode={isSelectionMode}
              onPress={() => handleBookPress(item.id)}
              onLongPress={() => handleBookLongPress(item.id)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onRefresh={scanLibrary}
          refreshing={isScanning}
        />
      )}

      {/* Rename modal */}
      <RenameModal
        visible={!!renameTarget}
        currentName={renameTargetBook?.name ?? ''}
        onConfirm={(newName) => {
          if (renameTarget) {
            renameSelected(renameTarget, newName);
            setRenameTarget(null);
            clearSelection();
          }
        }}
        onCancel={() => setRenameTarget(null)}
      />
    </SafeAreaView>
  );
}

function EmptyState({
  hasLibrary,
  isScanning,
  onPickFolder,
  onImport,
}: {
  hasLibrary: boolean;
  isScanning: boolean;
  onPickFolder: () => void;
  onImport: () => void;
}) {
  if (isScanning) {
    return (
      <View style={styles.empty}>
        <Ionicons name="search" size={48} color={COLORS.textMuted} />
        <Text style={styles.emptyTitle}>Scanning library…</Text>
      </View>
    );
  }

  return (
    <View style={styles.empty}>
      <Ionicons name="library-outline" size={64} color={COLORS.textMuted} />
      <Text style={styles.emptyTitle}>
        {hasLibrary ? 'No books found' : 'Set up your library'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {hasLibrary
          ? 'Add PDF or EPUB files to your library folder'
          : 'Choose a folder containing your PDF and EPUB files'}
      </Text>
      <View style={styles.emptyActions}>
        <TouchableOpacity style={styles.emptyBtn} onPress={onPickFolder}>
          <Ionicons name="folder-open-outline" size={18} color="#fff" />
          <Text style={styles.emptyBtnText}>Choose Folder</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.emptyBtn, styles.emptyBtnSecondary]} onPress={onImport}>
          <Ionicons name="document-attach-outline" size={18} color={COLORS.primary} />
          <Text style={[styles.emptyBtnText, { color: COLORS.primary }]}>Import Files</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 4,
  },
  iconBtn: {
    padding: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  bookCount: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  sortBtns: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 'auto',
  },
  sortBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
  },
  sortBtnActive: {
    backgroundColor: COLORS.primary,
  },
  sortBtnText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  sortBtnTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    paddingVertical: 8,
    paddingBottom: 24,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  emptyBtnSecondary: {
    backgroundColor: `${COLORS.primary}22`,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  emptyBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
