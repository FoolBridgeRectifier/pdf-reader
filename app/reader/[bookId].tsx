import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLibraryStore } from '../../store/libraryStore';
import { useReaderStore } from '../../store/readerStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTTSStore } from '../../store/ttsStore';
import { useTTS } from '../../hooks/useTTS';

import { PDFReader } from '../../components/reader/PDFReader';
import { EPUBReader } from '../../components/reader/EPUBReader';
import { ReaderHeader } from '../../components/reader/ReaderHeader';
import { ProgressBar } from '../../components/reader/ProgressBar';
import { TableOfContents } from '../../components/reader/TableOfContents';
import { ReaderSettings } from '../../components/reader/ReaderSettings';
import { SearchPanel } from '../../components/reader/SearchPanel';
import { TTSControls } from '../../components/reader/TTSControls';

import { COLORS } from '../../constants/theme';

export default function ReaderScreen() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const { books } = useLibraryStore();
  const {
    showOverlay,
    toggleOverlay,
    setCurrentBook,
    setLoading,
    extractedText,
    reset,
  } = useReaderStore();
  const { ttsEnabled } = useSettingsStore();
  const { status: ttsStatus } = useTTSStore();

  const book = books.find((b) => b.id === bookId);

  const {
    status,
    loadText,
    play,
    pause,
    resume,
    stop,
    skipToSentence,
    currentSentenceIndex,
  } = useTTS();

  // Animated overlay visibility
  const overlayOpacity = useSharedValue(1);
  const headerStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
    transform: [{ translateY: (1 - overlayOpacity.value) * -60 }],
    pointerEvents: overlayOpacity.value > 0.1 ? 'auto' : 'none',
  }));
  const footerStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
    transform: [{ translateY: (1 - overlayOpacity.value) * 60 }],
    pointerEvents: overlayOpacity.value > 0.1 ? 'auto' : 'none',
  }));

  useEffect(() => {
    overlayOpacity.value = withTiming(showOverlay ? 1 : 0, {
      duration: 220,
      easing: Easing.inOut(Easing.ease),
    });
  }, [showOverlay]);

  // Set current book on mount
  useEffect(() => {
    if (book) setCurrentBook(book);
    return () => {
      reset();
    };
  }, [bookId]);

  // Load extracted text into TTS when it becomes available
  useEffect(() => {
    if (extractedText.length > 0 && ttsEnabled) {
      loadText(extractedText);
    }
  }, [extractedText, ttsEnabled]);

  if (!book) {
    return null;
  }

  const bookTitle = book.name.replace(/\.(pdf|epub)$/i, '');

  const handleTap = useCallback(() => {
    toggleOverlay();
  }, [toggleOverlay]);

  return (
    <View style={styles.container}>
      {/* Main content — PDF or EPUB */}
      <TouchableWithoutFeedback onPress={handleTap}>
        <View style={styles.readerArea}>
          {book.type === 'pdf' ? (
            <PDFReader path={book.path} bookId={book.id} onTap={handleTap} />
          ) : (
            <EPUBReader path={book.path} bookId={book.id} onTap={handleTap} />
          )}
        </View>
      </TouchableWithoutFeedback>

      {/* Overlay chrome — header + footer (animated in/out) */}
      <Animated.View style={[styles.header, headerStyle]} pointerEvents="box-none">
        <ReaderHeader title={bookTitle} bookType={book.type} />
      </Animated.View>

      <Animated.View style={[styles.footer, footerStyle]} pointerEvents="box-none">
        <ProgressBar />
      </Animated.View>

      {/* TTS controls (always visible when TTS active) */}
      {ttsEnabled && (
        <View style={styles.ttsContainer}>
          <TTSControls
            onPlay={() => play()}
            onPause={pause}
            onResume={resume}
            onStop={stop}
            onSkipBack={() => skipToSentence(Math.max(0, currentSentenceIndex - 1))}
            onSkipForward={() => skipToSentence(currentSentenceIndex + 1)}
          />
        </View>
      )}

      {/* Panels */}
      <TableOfContents />
      <ReaderSettings />
      <SearchPanel />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  readerArea: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  ttsContainer: {
    position: 'absolute',
    bottom: 52, // above the progress bar
    left: 0,
    right: 0,
    zIndex: 20,
  },
});
