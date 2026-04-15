import React, { useCallback, useRef, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useReaderStore } from '../../store/readerStore';
import { useLibraryStore } from '../../store/libraryStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTTSStore } from '../../store/ttsStore';
import { COLORS } from '../../constants/theme';

interface EPUBReaderProps {
  path: string;
  bookId: string;
  onTap: () => void;
}

export function EPUBReader({ path, bookId, onTap }: EPUBReaderProps) {
  const webViewRef = useRef<WebView>(null);
  const {
    setLoading,
    setPage,
    setProgress,
    setToc,
    setCurrentCfi,
    setExtractedText,
    currentCfi,
  } = useReaderStore();
  const { updateBookProgress, books } = useLibraryStore();
  const settings = useSettingsStore();
  const { highlightedSentenceId, sentences } = useTTSStore();

  const book = books.find((b) => b.id === bookId);

  // Build reader settings CSS injected into epub.js
  const getThemeColors = () => {
    switch (settings.readerTheme) {
      case 'sepia':
        return { bg: '#F3ECD8', text: '#3B2F1A' };
      case 'dark':
        return { bg: '#1C1C1E', text: '#E5E5EA' };
      case 'amoled':
        return { bg: '#000000', text: '#CCCCCC' };
      default:
        return { bg: '#FFFEF7', text: '#1a1a1a' };
    }
  };

  const { bg, text: textColor } = getThemeColors();

  // When highlighted sentence changes, scroll to and highlight it in the webview
  useEffect(() => {
    if (!highlightedSentenceId || !sentences.length) return;
    const sentence = sentences.find((s) => s.id === highlightedSentenceId);
    if (!sentence) return;
    webViewRef.current?.injectJavaScript(`
      window.highlightSentence(${JSON.stringify(sentence.text)});
      true;
    `);
  }, [highlightedSentenceId, sentences]);

  const htmlContent = buildEpubReaderHTML({
    bookPath: path,
    fontFamily: settings.fontFamily,
    fontSize: settings.fontSize,
    lineHeight: settings.lineHeight,
    paragraphSpacing: settings.paragraphSpacing,
    textAlign: settings.textAlign,
    pageMargin: settings.pageMargin,
    pageFlow: settings.pageFlow,
    bgColor: bg,
    textColor,
    initialCfi: book?.lastPosition as string | undefined,
  });

  const handleMessage = useCallback(
    (event: { nativeEvent: { data: string } }) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data) as Record<string, unknown>;
        switch (msg.type) {
          case 'loaded':
            setLoading(false);
            if (msg.toc) setToc(msg.toc as any);
            break;
          case 'locationChanged':
            if (typeof msg.cfi === 'string') {
              setCurrentCfi(msg.cfi);
              updateBookProgress(bookId, {
                lastPosition: msg.cfi as any,
                progressPercent: typeof msg.percent === 'number' ? msg.percent * 100 : undefined,
              });
              if (typeof msg.percent === 'number') setProgress(msg.percent);
            }
            break;
          case 'textExtracted':
            if (Array.isArray(msg.paragraphs)) {
              setExtractedText(msg.paragraphs as string[]);
            }
            break;
          case 'tap':
            onTap();
            break;
        }
      } catch {}
    },
    [bookId, setLoading, setToc, setCurrentCfi, setProgress, setExtractedText, updateBookProgress, onTap]
  );

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: htmlContent, baseUrl: '' }}
        style={[styles.webview, { backgroundColor: bg }]}
        onMessage={handleMessage}
        javaScriptEnabled
        allowFileAccess
        allowUniversalAccessFromFileURLs
        allowingReadAccessToURL="file://"
        mixedContentMode="always"
        onLoadEnd={() => setLoading(false)}
      />
    </View>
  );
}

interface EPUBHtmlParams {
  bookPath: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  paragraphSpacing: number;
  textAlign: string;
  pageMargin: number;
  pageFlow: 'continuous' | 'paged';
  bgColor: string;
  textColor: string;
  initialCfi?: string;
}

function buildEpubReaderHTML(p: EPUBHtmlParams): string {
  const flow = p.pageFlow === 'paged' ? 'paginated' : 'scrolled';

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no"/>
<script src="https://cdn.jsdelivr.net/npm/epubjs@0.3.93/dist/epub.min.js"></script>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%;
    background: ${p.bgColor};
    overflow: hidden;
  }
  #viewer {
    width: 100%; height: 100%;
  }
  /* TTS highlight overlay */
  .tts-highlight {
    background-color: rgba(255, 220, 0, 0.45) !important;
    border-radius: 3px;
    transition: background-color 0.15s;
  }
</style>
</head>
<body>
<div id="viewer"></div>
<script>
(function() {
  var book = ePub(${JSON.stringify(p.bookPath)});
  var rendition = book.renderTo('viewer', {
    flow: '${flow}',
    width: '100%',
    height: '100%',
    spread: 'none',
  });

  // Apply typography
  rendition.themes.default({
    body: {
      'font-family': '${p.fontFamily}, serif',
      'font-size': '${p.fontSize}px',
      'line-height': '${p.lineHeight}',
      'color': '${p.textColor}',
      'background': '${p.bgColor}',
      'text-align': '${p.textAlign}',
      'padding': '${p.pageMargin}px',
    },
    p: {
      'margin-bottom': '${p.paragraphSpacing}px',
    }
  });

  ${p.initialCfi ? `rendition.display(${JSON.stringify(p.initialCfi)});` : 'rendition.display();'}

  // Extract TOC
  book.loaded.navigation.then(function(nav) {
    var toc = extractToc(nav.toc, 0);
    postMsg({ type: 'loaded', toc: toc });
    // Extract visible text
    extractAllText();
  });

  function extractToc(items, level) {
    return items.map(function(item) {
      return {
        id: item.id,
        title: item.label,
        href: item.href,
        level: level,
        children: item.subitems ? extractToc(item.subitems, level + 1) : []
      };
    });
  }

  function extractAllText() {
    book.spine.each(function(item) {
      item.load(book.load.bind(book)).then(function(doc) {
        var paras = Array.from(doc.querySelectorAll('p, h1, h2, h3, h4, blockquote'))
          .map(function(el) { return el.textContent.trim(); })
          .filter(function(t) { return t.length > 10; });
        postMsg({ type: 'textExtracted', paragraphs: paras });
      });
    });
  }

  // Track location changes
  rendition.on('locationChanged', function(loc) {
    postMsg({
      type: 'locationChanged',
      cfi: loc.start.cfi,
      percent: book.locations ? book.locations.percentageFromCfi(loc.start.cfi) : 0
    });
  });

  // Tap to toggle overlay
  rendition.on('click', function(event) {
    postMsg({ type: 'tap' });
  });

  // TTS sentence highlight
  window.highlightSentence = function(sentenceText) {
    rendition.getContents().forEach(function(content) {
      var doc = content.document;
      // Remove previous highlights
      doc.querySelectorAll('.tts-highlight').forEach(function(el) {
        var parent = el.parentNode;
        while (el.firstChild) parent.insertBefore(el.firstChild, el);
        parent.removeChild(el);
      });
      // Find and highlight new sentence
      highlightTextInDoc(doc, sentenceText);
    });
  };

  function highlightTextInDoc(doc, text) {
    if (!text || text.length < 3) return;
    var walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      nodes.push(node);
    }
    var fullText = nodes.map(function(n) { return n.nodeValue; }).join('');
    var idx = fullText.indexOf(text.substring(0, 30));
    if (idx < 0) return;

    var charCount = 0;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var len = n.nodeValue.length;
      if (charCount + len > idx) {
        var localIdx = idx - charCount;
        var range = doc.createRange();
        range.setStart(n, Math.min(localIdx, len));
        range.setEnd(n, Math.min(localIdx + text.length, len));
        var mark = doc.createElement('mark');
        mark.className = 'tts-highlight';
        try {
          range.surroundContents(mark);
          mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch(e) {}
        break;
      }
      charCount += len;
    }
  }

  function postMsg(data) {
    try { window.ReactNativeWebView.postMessage(JSON.stringify(data)); } catch(e) {}
  }
})();
</script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
});
