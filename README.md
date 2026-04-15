# Ebook Reader — React Native App

A full-featured PDF & EPUB reader with AI-powered emotional read-aloud, built with Expo (React Native).

---

## Features

### Library
- Browse a chosen folder for PDF and EPUB files
- Long-press to enter selection mode
- **Select all**, **delete**, and **rename** files
- Sort by name, date, or file size
- Search by title
- Reading progress per book (persisted)
- Import files directly via document picker

### Reader
- PDF rendering via `react-native-pdf`
- EPUB rendering via WebView + `epub.js`
- **Tap anywhere** to toggle the chrome (header/footer)
- **Top-left**: Back button + hamburger → Table of Contents drawer
- **Top-right**: Search icon + Settings gear
- **Bottom**: Reading progress bar with page number and percentage

### Reader Settings (bottom sheet)
| Setting | Options |
|---|---|
| Background theme | Light · Sepia · Dark · AMOLED |
| Font | Georgia · Helvetica · Courier · System |
| Font size | 12–32px |
| Line spacing | 1.2×–2.4× |
| Paragraph gap | 8–32px |
| Text align | Left · Justify · Center · Right |
| Page margin | 8–40px |
| Page flow | **Paged** (horizontal) · **Continuous** (vertical scroll, no gaps) |

### AI Read Aloud
- Powered by **ElevenLabs** — best-in-class emotional TTS
- **Yellow sentence highlight** tracks exactly what's being read
- **Model**: `eleven_turbo_v2_5` — ~300ms latency, full emotional range
- **Context strategy**: each sentence is sent with 3 preceding + 2 following sentences so the AI understands narrative tone, dialogue beats, and pacing
- **Voice settings**: low stability (0.3) + high style (0.6) = maximum expressiveness
- 6 configurable voices, adjustable emotion level and speed
- Skip back/forward by sentence, pause/resume

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Start the dev server
```bash
npx expo start
```

### 3. Configure ElevenLabs API key
Open the app → **Settings** → paste your ElevenLabs API key → **Validate & Save**

Get a free key at [elevenlabs.io](https://elevenlabs.io) (10,000 chars/month free).

---

## Architecture

```
app/
  _layout.tsx          # Root layout, GestureHandlerRootView, StatusBar
  index.tsx            # Library screen
  reader/[bookId].tsx  # Reader screen
  settings.tsx         # App + TTS settings

components/
  library/
    BookItem.tsx        # Single book row with progress
    SelectionBar.tsx    # Multi-select action bar
    RenameModal.tsx     # Rename dialog
  reader/
    PDFReader.tsx       # react-native-pdf wrapper
    EPUBReader.tsx      # WebView + epub.js with highlight injection
    ReaderHeader.tsx    # Animated top bar (TOC, settings, search)
    ProgressBar.tsx     # Animated bottom progress
    TableOfContents.tsx # Slide-in TOC drawer
    ReaderSettings.tsx  # Bottom-sheet typography/layout settings
    SearchPanel.tsx     # Full-text search within extracted text
    TTSControls.tsx     # Play/pause/skip/stop TTS bar

store/
  libraryStore.ts  # Books, selection, sort (Zustand + AsyncStorage)
  readerStore.ts   # Current book, page, overlay, TOC, search state
  settingsStore.ts # Typography, TTS, library path (persisted)
  ttsStore.ts      # TTS playback state, sentence timings, highlight

hooks/
  useTTS.ts         # TTS orchestration: synthesize → play → highlight → next
  useFileManager.ts # Scan dir, import, delete, rename

utils/
  elevenlabs.ts   # ElevenLabs API: synthesize with timestamps, word timings
  textParser.ts   # Sentence chunking, TTS context builder, book analysis
  fileManager.ts  # expo-file-system wrappers, file format helpers
```

---

## AI TTS Design Decisions

### Model: `eleven_turbo_v2_5`
- **Why**: Lowest latency (~300ms/sentence) while maintaining full emotional expression. `eleven_multilingual_v2` is higher quality but 2–3× slower, creating noticeable gaps between sentences.

### Context passing
ElevenLabs accepts `previous_text` and `next_text` alongside the current sentence. This is the **key** to emotional reading:

```
previous_text: "The door creaked. She held her breath."
text:          "Something was in the room with her."        ← synthesized
next_text:     "She could hear it breathing."
```

The model adjusts **pitch, pace, and affect** based on narrative context — whispers, tension, relief — rather than monotone sentence-by-sentence synthesis.

### Voice settings for emotion
```
stability:        0.3   (low = more varied, expressive delivery)
style:            0.6   (high = amplifies emotional cues in text)
similarity_boost: 0.75  (preserves voice identity while allowing range)
use_speaker_boost: true (maximizes voice clarity)
```

### Highlight synchronization
ElevenLabs' `/with-timestamps` endpoint returns character-level timing arrays. The app:
1. Converts character timings → word timings
2. Marks sentence start/end from first/last word
3. During playback, polls `expo-av` position every 50ms
4. Highlights the sentence whose time range contains current position
5. For EPUB: injects `highlightSentence(text)` into the WebView via `injectJavaScript`

---

## Dependencies

| Package | Purpose |
|---|---|
| `expo ~51` | Core framework |
| `expo-router ~3.5` | File-based navigation |
| `react-native-pdf` | PDF rendering |
| `react-native-webview` | EPUB via epub.js |
| `expo-av` | Audio playback for TTS |
| `expo-file-system` | File operations |
| `expo-document-picker` | File/folder import |
| `zustand` | State management |
| `react-native-reanimated` | Smooth overlay animations |
| `@expo/vector-icons` | Ionicons UI icons |
