import React, { useCallback, useRef } from 'react';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import Pdf from 'react-native-pdf';
import { useReaderStore } from '../../store/readerStore';
import { useLibraryStore } from '../../store/libraryStore';
import { useSettingsStore } from '../../store/settingsStore';
import { COLORS } from '../../constants/theme';

interface PDFReaderProps {
  path: string;
  bookId: string;
  onTap: () => void;
}

export function PDFReader({ path, bookId, onTap }: PDFReaderProps) {
  const { setPage, setLoading, setExtractedText } = useReaderStore();
  const { updateBookProgress } = useLibraryStore();
  const { pageFlow, pageMargin } = useSettingsStore();
  const pdfRef = useRef<any>(null);

  const handleLoadComplete = useCallback(
    (numberOfPages: number) => {
      setPage(1, numberOfPages);
      setLoading(false);
    },
    [setPage, setLoading]
  );

  const handlePageChanged = useCallback(
    (page: number, numberOfPages: number) => {
      setPage(page, numberOfPages);
      const percent = (page / numberOfPages) * 100;
      updateBookProgress(bookId, {
        lastPosition: page,
        totalPages: numberOfPages,
        progressPercent: percent,
      });
    },
    [bookId, setPage, updateBookProgress]
  );

  const handleError = useCallback((error: unknown) => {
    console.error('PDF error:', error);
    setLoading(false);
  }, [setLoading]);

  return (
    <View style={styles.container}>
      <Pdf
        ref={pdfRef}
        source={{ uri: path, cache: true }}
        style={styles.pdf}
        onLoadComplete={handleLoadComplete}
        onPageChanged={handlePageChanged}
        onError={handleError}
        onPress={onTap}
        horizontal={pageFlow === 'paged'}
        enablePaging={pageFlow === 'paged'}
        spacing={pageFlow === 'paged' ? 0 : 8}
        fitPolicy={0} // FIT_WIDTH
        renderActivityIndicator={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading PDF…</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2a2a2a',
  },
  pdf: {
    flex: 1,
    width: '100%',
    backgroundColor: '#2a2a2a',
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
