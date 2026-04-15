import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettingsStore } from '../store/settingsStore';
import { useLibraryStore } from '../store/libraryStore';
import { useFileManager } from '../hooks/useFileManager';
import { validateApiKey } from '../utils/elevenlabs';
import { COLORS, ELEVENLABS_MODELS } from '../constants/theme';

export default function SettingsScreen() {
  const settings = useSettingsStore();
  const { books } = useLibraryStore();
  const { pickFolder } = useFileManager();
  const [apiKeyInput, setApiKeyInput] = useState(settings.elevenLabsApiKey);
  const [apiKeyValid, setApiKeyValid] = useState<boolean | null>(null);
  const [validating, setValidating] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  const handleValidateApiKey = async () => {
    setValidating(true);
    const valid = await validateApiKey(apiKeyInput.trim());
    setApiKeyValid(valid);
    setValidating(false);
    if (valid) {
      settings.setReaderSetting('elevenLabsApiKey', apiKeyInput.trim());
      Alert.alert('Success', 'API key is valid and saved!');
    } else {
      Alert.alert('Invalid Key', 'The API key was rejected by ElevenLabs. Check it and try again.');
    }
  };

  const handleSaveApiKey = () => {
    settings.setReaderSetting('elevenLabsApiKey', apiKeyInput.trim());
    Alert.alert('Saved', 'API key saved.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Library section */}
        <SectionHeader>Library</SectionHeader>
        <View style={styles.card}>
          <Text style={styles.label}>Library Folder</Text>
          <Text style={styles.value} numberOfLines={2}>
            {settings.libraryPath || 'Not set'}
          </Text>
          <TouchableOpacity style={styles.btn} onPress={pickFolder}>
            <Ionicons name="folder-open-outline" size={16} color={COLORS.primary} />
            <Text style={styles.btnText}>Choose Folder</Text>
          </TouchableOpacity>
          <Text style={styles.hint}>{books.length} books in library</Text>
        </View>

        {/* ElevenLabs section */}
        <SectionHeader>AI Read Aloud</SectionHeader>
        <View style={styles.card}>
          <Text style={styles.infoText}>
            Powered by <Text style={{ color: COLORS.primary, fontWeight: '700' }}>ElevenLabs</Text>{' '}
            — the most emotionally expressive text-to-speech AI available.{'\n\n'}
            Model: <Text style={{ fontWeight: '600' }}>Turbo v2.5</Text> for low latency emotional
            reading with sentence-level prosody context.
          </Text>

          <Text style={[styles.label, { marginTop: 16 }]}>ElevenLabs API Key</Text>
          <View style={styles.apiKeyRow}>
            <TextInput
              style={styles.apiKeyInput}
              value={apiKeyInput}
              onChangeText={setApiKeyInput}
              placeholder="sk-..."
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry={!showApiKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setShowApiKey(!showApiKey)} style={styles.eyeBtn}>
              <Ionicons
                name={showApiKey ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>

          {apiKeyValid !== null && (
            <Text style={[styles.apiStatus, { color: apiKeyValid ? COLORS.success : COLORS.danger }]}>
              {apiKeyValid ? '✓ Valid API key' : '✗ Invalid API key'}
            </Text>
          )}

          <View style={styles.apiKeyBtns}>
            <TouchableOpacity
              style={[styles.btn, styles.btnOutline]}
              onPress={handleSaveApiKey}
              disabled={!apiKeyInput.trim()}
            >
              <Text style={[styles.btnText, { color: COLORS.text }]}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btn}
              onPress={handleValidateApiKey}
              disabled={validating || !apiKeyInput.trim()}
            >
              <Text style={styles.btnText}>{validating ? 'Validating…' : 'Validate & Save'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { marginTop: 20 }]}>TTS Model</Text>
          <View style={styles.modelRow}>
            {ELEVENLABS_MODELS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.modelBtn, settings.ttsModelId === m.id && styles.modelBtnActive]}
                onPress={() => settings.setReaderSetting('ttsModelId', m.id)}
              >
                <Text style={[styles.modelName, settings.ttsModelId === m.id && { color: COLORS.primary }]}>
                  {m.name}
                </Text>
                <Text style={styles.modelDesc}>{m.description}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.hint, { marginTop: 16 }]}>
            Get your free API key at elevenlabs.io · Free tier includes 10,000 chars/month
          </Text>
        </View>

        {/* How it works section */}
        <SectionHeader>How AI Reading Works</SectionHeader>
        <View style={styles.card}>
          <InfoRow
            icon="chatbubbles-outline"
            title="Emotional Context"
            desc="Each sentence is sent with the 3 preceding and 2 following sentences so the AI understands tone, dialogue, and emotional beats."
          />
          <InfoRow
            icon="pulse-outline"
            title="Highlight Sync"
            desc="ElevenLabs returns character-level timestamps. The app maps these to sentences and highlights the exact sentence being read."
          />
          <InfoRow
            icon="musical-notes-outline"
            title="Expressive Settings"
            desc="Low stability + high style settings allow full emotional range — whispering, excitement, sadness — matching the text."
          />
          <InfoRow
            icon="flash-outline"
            title="Low Latency"
            desc="Turbo v2.5 model generates audio in ~300ms per sentence, enabling seamless real-time reading."
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionHeader}>{children}</Text>;
}

function InfoRow({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon as any} size={20} color={COLORS.primary} />
      </View>
      <View style={styles.infoText2}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoDesc}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  backBtn: { padding: 4 },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  content: {
    padding: 16,
    gap: 8,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 14,
    color: COLORS.text,
  },
  hint: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  btnOutline: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  apiKeyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
  },
  apiKeyInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 12,
    fontFamily: 'Courier New',
  },
  eyeBtn: {
    padding: 8,
  },
  apiStatus: {
    fontSize: 13,
    fontWeight: '600',
  },
  apiKeyBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  modelRow: {
    gap: 8,
  },
  modelBtn: {
    padding: 12,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  modelBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}18`,
  },
  modelName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  modelDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: `${COLORS.primary}22`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText2: {
    flex: 1,
    gap: 3,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  infoDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
});
