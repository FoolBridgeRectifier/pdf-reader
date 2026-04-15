import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookFile } from '../../store/libraryStore';
import { COLORS } from '../../constants/theme';
import { formatFileSize, formatDate } from '../../utils/fileManager';

interface BookItemProps {
  book: BookFile;
  isSelected: boolean;
  isSelectionMode: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

export function BookItem({
  book,
  isSelected,
  isSelectionMode,
  onPress,
  onLongPress,
}: BookItemProps) {
  const isPdf = book.type === 'pdf';

  return (
    <TouchableOpacity
      style={[styles.container, isSelected && styles.selected]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      {/* Cover / Icon */}
      <View style={[styles.cover, isPdf ? styles.pdfCover : styles.epubCover]}>
        <Ionicons
          name={isPdf ? 'document-text' : 'book'}
          size={28}
          color={isPdf ? '#FF6B6B' : '#4ECDC4'}
        />
        <Text style={styles.typeLabel}>{book.type.toUpperCase()}</Text>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {book.name.replace(/\.(pdf|epub)$/i, '')}
        </Text>
        <Text style={styles.meta}>
          {formatFileSize(book.size)} · {formatDate(book.modifiedAt)}
        </Text>
        {(book.progressPercent ?? 0) > 0 && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${book.progressPercent}%` }]} />
            <Text style={styles.progressText}>
              {Math.round(book.progressPercent ?? 0)}%
            </Text>
          </View>
        )}
      </View>

      {/* Selection checkbox */}
      {isSelectionMode && (
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && (
            <Ionicons name="checkmark" size={16} color="#fff" />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginVertical: 5,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}22`,
  },
  cover: {
    width: 60,
    height: 80,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  pdfCover: {
    backgroundColor: '#FF6B6B22',
  },
  epubCover: {
    backgroundColor: '#4ECDC422',
  },
  typeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 4,
    letterSpacing: 1,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  meta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  progressContainer: {
    marginTop: 8,
    height: 3,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: 'hidden',
    position: 'relative',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  progressText: {
    position: 'absolute',
    right: 0,
    top: 5,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  checkboxSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
});
