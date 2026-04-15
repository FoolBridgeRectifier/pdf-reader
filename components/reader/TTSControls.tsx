import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTTSStore } from '../../store/ttsStore';
import { COLORS } from '../../constants/theme';

interface TTSControlsProps {
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
}

export function TTSControls({
  onPlay,
  onPause,
  onResume,
  onStop,
  onSkipBack,
  onSkipForward,
}: TTSControlsProps) {
  const { status, currentSentenceIndex, sentences, error } = useTTSStore();

  const isLoading = status === 'loading';
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const isActive = isPlaying || isPaused || isLoading;

  if (!isActive && status === 'idle') {
    return (
      <TouchableOpacity style={styles.playFab} onPress={onPlay}>
        <Ionicons name="headset" size={20} color="#fff" />
        <Text style={styles.playFabText}>Read Aloud</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.bar}>
      {error ? (
        <Text style={styles.error} numberOfLines={2}>{error}</Text>
      ) : (
        <Text style={styles.info} numberOfLines={1}>
          {sentences[currentSentenceIndex]?.text.slice(0, 60) ?? ''}…
        </Text>
      )}

      <View style={styles.controls}>
        <TouchableOpacity style={styles.ctrlBtn} onPress={onSkipBack} disabled={isLoading}>
          <Ionicons name="play-skip-back" size={20} color={isLoading ? COLORS.textMuted : COLORS.text} />
        </TouchableOpacity>

        {isLoading ? (
          <View style={styles.playBtn}>
            <ActivityIndicator size="small" color="#fff" />
          </View>
        ) : isPlaying ? (
          <TouchableOpacity style={styles.playBtn} onPress={onPause}>
            <Ionicons name="pause" size={22} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.playBtn} onPress={onResume}>
            <Ionicons name="play" size={22} color="#fff" />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.ctrlBtn} onPress={onSkipForward} disabled={isLoading}>
          <Ionicons name="play-skip-forward" size={20} color={isLoading ? COLORS.textMuted : COLORS.text} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.ctrlBtn} onPress={onStop}>
          <Ionicons name="stop" size={20} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  playFab: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  playFabText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  bar: {
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  info: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  error: {
    flex: 1,
    fontSize: 11,
    color: COLORS.danger,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ctrlBtn: {
    padding: 6,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
