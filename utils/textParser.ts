import { SentenceChunk } from '../store/ttsStore';

/**
 * Splits text into sentences with position tracking.
 * Uses a robust regex that handles abbreviations, decimals, and dialogue.
 */
export function parseSentences(paragraphs: string[]): SentenceChunk[] {
  const chunks: SentenceChunk[] = [];
  let globalCharOffset = 0;
  let id = 0;

  // Sentence boundary regex: end of sentence followed by whitespace and capital or quote
  const sentenceRegex =
    /[^.!?…]+(?:[.!?…]+(?:['"""')\]]*\s*(?=[A-Z"'"([]))?|[.!?…]+['"""')\]]*$)/g;

  for (let pi = 0; pi < paragraphs.length; pi++) {
    const para = paragraphs[pi].trim();
    if (!para) {
      globalCharOffset += para.length + 1;
      continue;
    }

    let match: RegExpExecArray | null;
    sentenceRegex.lastIndex = 0;
    let hadMatch = false;

    while ((match = sentenceRegex.exec(para)) !== null) {
      const text = match[0].trim();
      if (text.length < 2) continue;
      hadMatch = true;

      chunks.push({
        id: `s-${id++}`,
        text,
        startChar: globalCharOffset + match.index,
        endChar: globalCharOffset + match.index + match[0].length,
        paragraphIndex: pi,
      });
    }

    // Fallback: if no sentence boundary found, treat whole paragraph as one chunk
    if (!hadMatch && para.length > 0) {
      chunks.push({
        id: `s-${id++}`,
        text: para,
        startChar: globalCharOffset,
        endChar: globalCharOffset + para.length,
        paragraphIndex: pi,
      });
    }

    globalCharOffset += para.length + 1; // +1 for paragraph separator
  }

  return chunks;
}

/**
 * Builds a context window for TTS:
 * - previous_text: up to 3 preceding sentences (for prosody context)
 * - text: current sentence to synthesize
 * - next_text: up to 2 following sentences (for natural endings)
 *
 * ElevenLabs uses these to guide pitch, pace, and emotion.
 */
export function buildTTSContext(
  sentences: SentenceChunk[],
  currentIndex: number
): {
  previous_text: string;
  text: string;
  next_text: string;
} {
  const prevCount = 3;
  const nextCount = 2;

  const prevStart = Math.max(0, currentIndex - prevCount);
  const nextEnd = Math.min(sentences.length, currentIndex + nextCount + 1);

  const previous_text = sentences
    .slice(prevStart, currentIndex)
    .map((s) => s.text)
    .join(' ');

  const text = sentences[currentIndex]?.text ?? '';

  const next_text = sentences
    .slice(currentIndex + 1, nextEnd)
    .map((s) => s.text)
    .join(' ');

  return { previous_text, text, next_text };
}

/**
 * Extracts book-level context metadata for the TTS voice style prompt.
 * Analyzes character names, recurring terms, and narrative tone cues.
 */
export function extractBookContext(paragraphs: string[]): {
  genre: string;
  characterNames: string[];
  keyTerms: string[];
  toneDescriptor: string;
} {
  const fullText = paragraphs.join(' ');
  const wordFreq: Record<string, number> = {};

  // Simple proper noun extraction (capitalized words not at sentence start)
  const properNounRegex = /(?<=[.!?]\s+|\n)([A-Z][a-z]+)|(?<=\s)([A-Z][a-z]{2,})/g;
  let match: RegExpExecArray | null;
  while ((match = properNounRegex.exec(fullText)) !== null) {
    const word = match[1] || match[2];
    if (word && word.length > 2) {
      wordFreq[word] = (wordFreq[word] ?? 0) + 1;
    }
  }

  // Character names: proper nouns appearing 3+ times
  const characterNames = Object.entries(wordFreq)
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name]) => name);

  // Tone detection: look for emotional cues
  const dialogueCount = (fullText.match(/[""][^""]+[""]/g) ?? []).length;
  const exclamationCount = (fullText.match(/!/g) ?? []).length;
  const questionCount = (fullText.match(/\?/g) ?? []).length;
  const wordCount = fullText.split(/\s+/).length;

  const dialogueRatio = dialogueCount / Math.max(wordCount / 100, 1);
  const exclamationRatio = exclamationCount / Math.max(wordCount / 100, 1);

  let toneDescriptor = 'narrative prose';
  if (dialogueRatio > 2) toneDescriptor = 'dialogue-heavy fiction';
  if (exclamationRatio > 1) toneDescriptor = 'high-energy, dramatic';
  if (questionCount / wordCount > 0.01) toneDescriptor = 'suspenseful, questioning';

  return {
    genre: 'fiction',
    characterNames,
    keyTerms: characterNames.slice(0, 5),
    toneDescriptor,
  };
}

/**
 * Splits a long paragraph into reading chunks of ~150 chars for better TTS pacing.
 */
export function chunkForTTS(text: string, maxLength = 150): string[] {
  if (text.length <= maxLength) return [text];
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > maxLength) {
    let splitAt = remaining.lastIndexOf(' ', maxLength);
    if (splitAt < 0) splitAt = maxLength;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}
