import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useReaderStore } from '../../store/readerStore';
import { COLORS } from '../../constants/theme';

export function ProgressBar() {
  const { currentPage, totalPages, progress } = useReaderStore();
  const percent = Math.round((progress || (totalPages > 0 ? currentPage / totalPages : 0)) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(percent, 100)}%` }]} />
      </View>
      <View style={styles.labels}>
        {totalPages > 0 ? (
          <>
            <Text style={styles.label}>Page {currentPage}</Text>
            <Text style={styles.label}>{percent}%</Text>
            <Text style={styles.label}>{totalPages} pages</Text>
          </>
        ) : (
          <>
            <Text style={styles.label} />
            <Text style={styles.label}>{percent}%</Text>
            <Text style={styles.label} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(15,15,26,0.95)',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  track: {
    height: 3,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 6,
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 11,
    color: COLORS.textMuted,
    minWidth: 60,
  },
});
