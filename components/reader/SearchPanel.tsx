import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useReaderStore } from '../../store/readerStore';
import { COLORS } from '../../constants/theme';

export function SearchPanel() {
  const { showSearch, setShowSearch, searchQuery, setSearchQuery, searchResults, setSearchResults, extractedText } =
    useReaderStore();
  const [localQuery, setLocalQuery] = useState('');

  const handleSearch = () => {
    const q = localQuery.trim().toLowerCase();
    if (!q || extractedText.length === 0) return;

    setSearchQuery(q);
    const results: Array<{ id: string; text: string; location: string | number }> = [];

    extractedText.forEach((para, idx) => {
      const lower = para.toLowerCase();
      let pos = lower.indexOf(q);
      while (pos !== -1 && results.length < 50) {
        const start = Math.max(0, pos - 40);
        const end = Math.min(para.length, pos + q.length + 60);
        const snippet = (start > 0 ? '…' : '') + para.slice(start, end) + (end < para.length ? '…' : '');
        results.push({
          id: `${idx}-${pos}`,
          text: snippet,
          location: idx,
        });
        pos = lower.indexOf(q, pos + 1);
      }
    });

    setSearchResults(results);
  };

  return (
    <Modal
      visible={showSearch}
      transparent
      animationType="slide"
      onRequestClose={() => setShowSearch(false)}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropPress} onPress={() => setShowSearch(false)} />
        <View style={styles.panel}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search in book…"
              placeholderTextColor={COLORS.textMuted}
              value={localQuery}
              onChangeText={setLocalQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              autoFocus
            />
            {localQuery.length > 0 && (
              <TouchableOpacity onPress={() => { setLocalQuery(''); setSearchResults([]); }}>
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {searchResults.length > 0 && (
            <Text style={styles.resultCount}>{searchResults.length} results</Text>
          )}

          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.resultItem} onPress={() => setShowSearch(false)}>
                <HighlightedText text={item.text} query={searchQuery} />
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              searchQuery ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>No results found</Text>
                </View>
              ) : null
            }
          />
        </View>
      </View>
    </Modal>
  );
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return <Text style={styles.resultText}>{text}</Text>;

  const parts: Array<{ text: string; highlight: boolean }> = [];
  const lower = text.toLowerCase();
  let last = 0;
  let idx = lower.indexOf(query);

  while (idx !== -1) {
    if (idx > last) parts.push({ text: text.slice(last, idx), highlight: false });
    parts.push({ text: text.slice(idx, idx + query.length), highlight: true });
    last = idx + query.length;
    idx = lower.indexOf(query, last);
  }
  if (last < text.length) parts.push({ text: text.slice(last), highlight: false });

  return (
    <Text style={styles.resultText}>
      {parts.map((p, i) =>
        p.highlight ? (
          <Text key={i} style={styles.resultHighlight}>
            {p.text}
          </Text>
        ) : (
          <Text key={i}>{p.text}</Text>
        )
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backdropPress: { flex: 1 },
  panel: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingTop: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
  },
  resultCount: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  resultItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  resultText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  resultHighlight: {
    backgroundColor: 'rgba(255, 220, 0, 0.45)',
    fontWeight: '700',
    borderRadius: 2,
  },
  empty: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
