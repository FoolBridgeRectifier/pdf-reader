/**
 * ElevenLabs TTS integration with emotional context and word-level timestamps.
 *
 * Model choice: eleven_turbo_v2_5
 * - Lowest latency (~300ms) for real-time reading
 * - Full emotional range via stability/style parameters
 * - Supports previous_text/next_text for prosody context
 * - Returns alignment data for word-level highlight sync
 *
 * Context strategy:
 * - previous_text: last 3 sentences → guides tone, rhythm, pitch carryover
 * - next_text: next 2 sentences → prevents unnatural sentence endings
 * - stability: 0.3 (low) → more expressive, emotional variation
 * - style: 0.6 (high) → amplifies emotional cues in text
 * - similarity_boost: 0.75 → stays close to voice while allowing range
 */

const BASE_URL = 'https://api.elevenlabs.io/v1';

export interface ElevenLabsAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

export interface ElevenLabsTTSResponse {
  audio_base64: string;
  alignment: ElevenLabsAlignment;
  normalized_alignment: ElevenLabsAlignment;
}

export interface WordTiming {
  word: string;
  startTime: number;
  endTime: number;
}

export interface TTSResult {
  audioBase64: string;
  wordTimings: WordTiming[];
  totalDuration: number;
}

export async function synthesizeWithTimestamps(params: {
  apiKey: string;
  voiceId: string;
  modelId: string;
  text: string;
  previousText?: string;
  nextText?: string;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  speed?: number;
}): Promise<TTSResult> {
  const {
    apiKey,
    voiceId,
    modelId,
    text,
    previousText = '',
    nextText = '',
    stability = 0.3,
    similarityBoost = 0.75,
    style = 0.6,
    speed = 1.0,
  } = params;

  const url = `${BASE_URL}/text-to-speech/${voiceId}/with-timestamps`;

  const body = {
    text,
    model_id: modelId,
    previous_text: previousText || undefined,
    next_text: nextText || undefined,
    voice_settings: {
      stability,
      similarity_boost: similarityBoost,
      style,
      use_speaker_boost: true,
    },
    // Speed is controlled via pronunciation_dictionary_locators or SSML
    // For now use a workaround with the optimize_streaming_latency param
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`ElevenLabs API error ${response.status}: ${err}`);
  }

  const data = (await response.json()) as ElevenLabsTTSResponse;

  const wordTimings = buildWordTimings(data.alignment);
  const totalDuration =
    data.alignment.character_end_times_seconds[
      data.alignment.character_end_times_seconds.length - 1
    ] ?? 0;

  return {
    audioBase64: data.audio_base64,
    wordTimings,
    totalDuration,
  };
}

/**
 * Converts character-level timing from ElevenLabs into word-level timings.
 * Groups consecutive non-space characters into words.
 */
function buildWordTimings(alignment: ElevenLabsAlignment): WordTiming[] {
  const timings: WordTiming[] = [];
  let currentWord = '';
  let wordStart = 0;

  for (let i = 0; i < alignment.characters.length; i++) {
    const char = alignment.characters[i];
    const startTime = alignment.character_start_times_seconds[i];
    const endTime = alignment.character_end_times_seconds[i];

    if (char === ' ' || char === '\n') {
      if (currentWord) {
        timings.push({ word: currentWord, startTime: wordStart, endTime });
        currentWord = '';
      }
    } else {
      if (!currentWord) wordStart = startTime;
      currentWord += char;
    }
  }

  if (currentWord) {
    const lastEnd =
      alignment.character_end_times_seconds[alignment.character_end_times_seconds.length - 1];
    timings.push({ word: currentWord, startTime: wordStart, endTime: lastEnd });
  }

  return timings;
}

/**
 * Returns the sentence timing from word timings.
 * (Start of first word → end of last word)
 */
export function getSentenceTiming(wordTimings: WordTiming[]): {
  startTime: number;
  endTime: number;
} {
  if (!wordTimings.length) return { startTime: 0, endTime: 0 };
  return {
    startTime: wordTimings[0].startTime,
    endTime: wordTimings[wordTimings.length - 1].endTime,
  };
}

/**
 * Converts base64 MP3 to a data URI usable by expo-av.
 */
export function base64ToDataUri(base64: string): string {
  return `data:audio/mpeg;base64,${base64}`;
}

/**
 * Validates an ElevenLabs API key by fetching the user endpoint.
 */
export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/user`, {
      headers: { 'xi-api-key': apiKey },
    });
    return res.ok;
  } catch {
    return false;
  }
}
