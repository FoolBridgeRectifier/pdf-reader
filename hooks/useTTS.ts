import { useCallback, useRef, useEffect } from 'react';
import { Audio } from 'expo-av';
import { useTTSStore, SentenceChunk } from '../store/ttsStore';
import { useSettingsStore } from '../store/settingsStore';
import {
  synthesizeWithTimestamps,
  base64ToDataUri,
  getSentenceTiming,
} from '../utils/elevenlabs';
import { buildTTSContext, parseSentences } from '../utils/textParser';

export function useTTS() {
  const {
    status,
    sentences,
    currentSentenceIndex,
    highlightedSentenceId,
    setStatus,
    setError,
    setSentences,
    setCurrentSentenceIndex,
    setHighlightedSentenceId,
    appendSentenceTiming,
    setCurrentAudioTime,
    stop: storeStop,
    reset,
  } = useTTSStore();

  const settings = useSettingsStore();

  // Keep a ref to the current Sound object so we can unload it
  const soundRef = useRef<Audio.Sound | null>(null);
  const playbackInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const isStoppingRef = useRef(false);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  async function cleanup() {
    isStoppingRef.current = true;
    if (playbackInterval.current) clearInterval(playbackInterval.current);
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch {}
      soundRef.current = null;
    }
    isStoppingRef.current = false;
  }

  /**
   * Load text paragraphs and parse into sentences for TTS.
   */
  const loadText = useCallback(
    (paragraphs: string[]) => {
      const parsed = parseSentences(paragraphs);
      setSentences(parsed);
    },
    [setSentences]
  );

  /**
   * Synthesize a single sentence and play it.
   * Highlights the sentence during playback.
   */
  async function playSentence(index: number, sentenceList: SentenceChunk[]) {
    if (isStoppingRef.current) return;
    if (index >= sentenceList.length) {
      storeStop();
      return;
    }

    const sentence = sentenceList[index];
    if (!sentence) return;

    setCurrentSentenceIndex(index);
    setHighlightedSentenceId(sentence.id);

    const { previous_text, text, next_text } = buildTTSContext(sentenceList, index);

    try {
      const result = await synthesizeWithTimestamps({
        apiKey: settings.elevenLabsApiKey,
        voiceId: settings.ttsVoiceId,
        modelId: settings.ttsModelId,
        text,
        previousText: previous_text,
        nextText: next_text,
        stability: settings.ttsStability,
        similarityBoost: settings.ttsSimilarityBoost,
        style: settings.ttsStyle,
        speed: settings.ttsSpeed,
      });

      const { startTime, endTime } = getSentenceTiming(result.wordTimings);
      appendSentenceTiming({
        sentenceId: sentence.id,
        startTime,
        endTime,
        wordTimings: result.wordTimings,
      });

      if (isStoppingRef.current) return;

      // Load and play audio
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: base64ToDataUri(result.audioBase64) },
        { shouldPlay: true, volume: 1.0 }
      );
      soundRef.current = sound;

      // Track playback time for word-level highlighting
      playbackInterval.current = setInterval(async () => {
        if (!sound) return;
        try {
          const status = await sound.getStatusAsync();
          if (status.isLoaded) {
            setCurrentAudioTime(status.positionMillis / 1000);
          }
        } catch {}
      }, 50);

      // Wait for playback to finish then move to next sentence
      await new Promise<void>((resolve) => {
        sound.setOnPlaybackStatusUpdate((playStatus) => {
          if (!playStatus.isLoaded) return;
          if (playStatus.didJustFinish) {
            if (playbackInterval.current) {
              clearInterval(playbackInterval.current);
              playbackInterval.current = null;
            }
            resolve();
          }
        });
      });

      if (!isStoppingRef.current) {
        await playSentence(index + 1, sentenceList);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'TTS failed');
      storeStop();
    }
  }

  const play = useCallback(
    async (fromIndex?: number) => {
      if (!settings.elevenLabsApiKey) {
        setError('ElevenLabs API key not set. Configure it in Settings.');
        return;
      }
      isStoppingRef.current = false;
      setStatus('playing');
      setError(null);
      await playSentence(fromIndex ?? currentSentenceIndex, sentences);
    },
    [settings.elevenLabsApiKey, currentSentenceIndex, sentences]
  );

  const pause = useCallback(async () => {
    setStatus('paused');
    if (playbackInterval.current) {
      clearInterval(playbackInterval.current);
      playbackInterval.current = null;
    }
    try {
      await soundRef.current?.pauseAsync();
    } catch {}
  }, []);

  const resume = useCallback(async () => {
    setStatus('playing');
    try {
      await soundRef.current?.playAsync();
    } catch {}
  }, []);

  const stop = useCallback(async () => {
    isStoppingRef.current = true;
    await cleanup();
    storeStop();
  }, [storeStop]);

  const skipToSentence = useCallback(
    async (index: number) => {
      await stop();
      isStoppingRef.current = false;
      setStatus('playing');
      await playSentence(index, sentences);
    },
    [sentences, stop]
  );

  return {
    status,
    highlightedSentenceId,
    sentences,
    currentSentenceIndex,
    loadText,
    play,
    pause,
    resume,
    stop,
    skipToSentence,
  };
}
