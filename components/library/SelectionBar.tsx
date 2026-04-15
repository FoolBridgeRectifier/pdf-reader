import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';

interface SelectionBarProps {
  selectedCount: number;
  totalCount: number;
  onSelectAll: () => void;
  onDelete: () => void;
  onRename: () => void;
  onCancel: () => void;
}

export function SelectionBar({
  selectedCount,
  totalCount,
  onSelectAll,
  onDelete,
  onRename,
  onCancel,
}: SelectionBarProps) {
  const allSelected = selectedCount === totalCount && totalCount > 0;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
        <Ionicons name="close" size={22} color={COLORS.text} />
      </TouchableOpacity>

      <Text style={styles.count}>
        {selectedCount} selected
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={onSelectAll}>
          <Ionicons
            name={allSelected ? 'checkmark-done-circle' : 'checkmark-done-circle-outline'}
            size={22}
            color={allSelected ? COLORS.primary : COLORS.text}
          />
          <Text style={[styles.actionLabel, allSelected && { color: COLORS.primary }]}>
            All
          </Text>
        </TouchableOpacity>

        {selectedCount === 1 && (
          <TouchableOpacity style={styles.actionBtn} onPress={onRename}>
            <Ionicons name="pencil-outline" size={22} color={COLORS.text} />
            <Text style={styles.actionLabel}>Rename</Text>
          </TouchableOpacity>
        )}

        {selectedCount > 0 && (
          <TouchableOpacity style={styles.actionBtn} onPress={onDelete}>
            <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
            <Text style={[styles.actionLabel, { color: COLORS.danger }]}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  cancelBtn: {
    padding: 6,
    marginRight: 12,
  },
  count: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  actionBtn: {
    alignItems: 'center',
    gap: 2,
  },
  actionLabel: {
    fontSize: 11,
    color: COLORS.text,
  },
});
