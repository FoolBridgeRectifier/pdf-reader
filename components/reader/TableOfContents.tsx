import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useReaderStore, TocEntry } from '../../store/readerStore';
import { COLORS } from '../../constants/theme';

interface TocItemProps {
  entry: TocEntry;
  currentId: string | null;
  onPress: (entry: TocEntry) => void;
}

function TocItem({ entry, currentId, onPress }: TocItemProps) {
  const isActive = entry.id === currentId;
  const indent = entry.level * 16;

  return (
    <>
      <TouchableOpacity
        style={[styles.tocItem, { paddingLeft: 20 + indent }, isActive && styles.tocItemActive]}
        onPress={() => onPress(entry)}
      >
        {isActive && <View style={styles.activeDot} />}
        <Text
          style={[
            styles.tocTitle,
            { fontWeight: entry.level === 0 ? '600' : '400' },
            isActive && styles.tocTitleActive,
          ]}
          numberOfLines={2}
        >
          {entry.title}
        </Text>
      </TouchableOpacity>
      {entry.children?.map((child) => (
        <TocItem key={child.id} entry={child} currentId={currentId} onPress={onPress} />
      ))}
    </>
  );
}

export function TableOfContents() {
  const { showToc, setShowToc, toc, currentTocId } = useReaderStore();

  const handlePress = (entry: TocEntry) => {
    // Navigation is handled in the reader screen via store subscription
    useReaderStore.getState().setCurrentTocId(entry.id);
    setShowToc(false);
  };

  return (
    <Modal
      visible={showToc}
      transparent
      animationType="slide"
      onRequestClose={() => setShowToc(false)}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropPress} onPress={() => setShowToc(false)} />
        <View style={styles.drawer}>
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerTitle}>Contents</Text>
            <TouchableOpacity onPress={() => setShowToc(false)}>
              <Ionicons name="close" size={22} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {toc.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="document-text-outline" size={40} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No table of contents available</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {toc.map((entry) => (
                <TocItem
                  key={entry.id}
                  entry={entry}
                  currentId={currentTocId}
                  onPress={handlePress}
                />
              ))}
              <View style={{ height: 40 }} />
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
  },
  backdropPress: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    width: '75%',
    maxWidth: 320,
    backgroundColor: COLORS.surface,
    paddingTop: 16,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
    marginBottom: 8,
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  tocItem: {
    paddingVertical: 12,
    paddingRight: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tocItemActive: {
    backgroundColor: `${COLORS.primary}18`,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    marginRight: 8,
  },
  tocTitle: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
  },
  tocTitleActive: {
    color: COLORS.primary,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
