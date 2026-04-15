import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useReaderStore } from '../../store/readerStore';
import { COLORS } from '../../constants/theme';

interface ReaderHeaderProps {
  title: string;
  bookType: 'pdf' | 'epub';
}

export function ReaderHeader({ title, bookType }: ReaderHeaderProps) {
  const { setShowToc, setShowSettings, setShowSearch } = useReaderStore();

  return (
    <View style={styles.header}>
      {/* Left: back + TOC */}
      <View style={styles.left}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => setShowToc(true)}>
          <Ionicons name="menu" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Center: title */}
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      {/* Right: search + settings */}
      <View style={styles.right}>
        {bookType === 'epub' && (
          <TouchableOpacity style={styles.iconBtn} onPress={() => setShowSearch(true)}>
            <Ionicons name="search" size={22} color={COLORS.text} />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.iconBtn} onPress={() => setShowSettings(true)}>
          <Ionicons name="settings-outline" size={22} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 0 : StatusBar.currentHeight ?? 0;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15,15,26,0.95)',
    paddingTop: STATUSBAR_HEIGHT + 8,
    paddingBottom: 12,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
    justifyContent: 'flex-end',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  iconBtn: {
    padding: 8,
  },
});
