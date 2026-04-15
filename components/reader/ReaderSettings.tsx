import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Switch,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../store/settingsStore';
import {
  COLORS,
  READER_THEMES,
  TEXT_ALIGNS,
  FONT_SIZES,
  LINE_HEIGHTS,
  ELEVENLABS_VOICES,
} from '../../constants/theme';
import { useReaderStore } from '../../store/readerStore';

const FONTS = [
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Helvetica', value: 'Helvetica Neue' },
  { label: 'Courier', value: 'Courier New' },
  { label: 'System', value: 'System' },
];

const THEME_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  light: { bg: '#FFFEF7', text: '#1a1a1a', label: 'Light' },
  sepia: { bg: '#F3ECD8', text: '#3B2F1A', label: 'Sepia' },
  dark: { bg: '#1C1C1E', text: '#E5E5EA', label: 'Dark' },
  amoled: { bg: '#000000', text: '#CCCCCC', label: 'AMOLED' },
};

const ALIGN_ICONS: Record<string, string> = {
  left: 'reorder-three-outline',
  justify: 'reorder-four-outline',
  center: 'menu-outline',
  right: 'reorder-three-outline',
};

export function ReaderSettings() {
  const { showSettings, setShowSettings } = useReaderStore();
  const settings = useSettingsStore();

  const set = settings.setReaderSetting;

  return (
    <Modal
      visible={showSettings}
      transparent
      animationType="slide"
      onRequestClose={() => setShowSettings(false)}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropPress} onPress={() => setShowSettings(false)} />
        <View style={styles.panel}>
          <View style={styles.handle} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            {/* Theme */}
            <SectionTitle>Background</SectionTitle>
            <View style={styles.row}>
              {READER_THEMES.map((theme) => {
                const t = THEME_COLORS[theme];
                const active = settings.readerTheme === theme;
                return (
                  <TouchableOpacity
                    key={theme}
                    style={[
                      styles.themeBtn,
                      { backgroundColor: t.bg },
                      active && styles.themeBtnActive,
                    ]}
                    onPress={() => set('readerTheme', theme)}
                  >
                    <Text style={[styles.themeBtnText, { color: t.text }]}>{t.label}</Text>
                    {active && (
                      <View style={styles.themeCheck}>
                        <Ionicons name="checkmark" size={10} color={COLORS.primary} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Font */}
            <SectionTitle>Font</SectionTitle>
            <View style={styles.row}>
              {FONTS.map((f) => (
                <TouchableOpacity
                  key={f.value}
                  style={[styles.fontBtn, settings.fontFamily === f.value && styles.fontBtnActive]}
                  onPress={() => set('fontFamily', f.value)}
                >
                  <Text
                    style={[
                      styles.fontBtnText,
                      { fontFamily: f.value },
                      settings.fontFamily === f.value && styles.fontBtnTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Font size */}
            <SectionTitle>Font Size: {settings.fontSize}px</SectionTitle>
            <View style={styles.sliderRow}>
              <Text style={styles.sliderLabel}>A</Text>
              <View style={styles.stepRow}>
                {FONT_SIZES.map((size) => (
                  <TouchableOpacity
                    key={size}
                    style={[
                      styles.stepBtn,
                      settings.fontSize === size && styles.stepBtnActive,
                    ]}
                    onPress={() => set('fontSize', size)}
                  >
                    <Text style={[styles.stepText, settings.fontSize === size && styles.stepTextActive]}>
                      {size}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={[styles.sliderLabel, { fontSize: 20 }]}>A</Text>
            </View>

            {/* Line height */}
            <SectionTitle>Line Spacing: {settings.lineHeight}x</SectionTitle>
            <View style={styles.stepRow}>
              {LINE_HEIGHTS.map((lh) => (
                <TouchableOpacity
                  key={lh}
                  style={[styles.stepBtn, settings.lineHeight === lh && styles.stepBtnActive]}
                  onPress={() => set('lineHeight', lh)}
                >
                  <Text style={[styles.stepText, settings.lineHeight === lh && styles.stepTextActive]}>
                    {lh}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Paragraph spacing */}
            <SectionTitle>Paragraph Gap: {settings.paragraphSpacing}px</SectionTitle>
            <View style={styles.stepRow}>
              {[8, 12, 16, 20, 24, 32].map((sp) => (
                <TouchableOpacity
                  key={sp}
                  style={[styles.stepBtn, settings.paragraphSpacing === sp && styles.stepBtnActive]}
                  onPress={() => set('paragraphSpacing', sp)}
                >
                  <Text style={[styles.stepText, settings.paragraphSpacing === sp && styles.stepTextActive]}>
                    {sp}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Text align */}
            <SectionTitle>Text Align</SectionTitle>
            <View style={styles.row}>
              {TEXT_ALIGNS.map((align) => (
                <TouchableOpacity
                  key={align}
                  style={[styles.alignBtn, settings.textAlign === align && styles.alignBtnActive]}
                  onPress={() => set('textAlign', align)}
                >
                  <AlignIcon align={align} active={settings.textAlign === align} />
                </TouchableOpacity>
              ))}
            </View>

            {/* Page margin */}
            <SectionTitle>Page Margin: {settings.pageMargin}px</SectionTitle>
            <View style={styles.stepRow}>
              {[8, 12, 16, 20, 24, 32, 40].map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.stepBtn, settings.pageMargin === m && styles.stepBtnActive]}
                  onPress={() => set('pageMargin', m)}
                >
                  <Text style={[styles.stepText, settings.pageMargin === m && styles.stepTextActive]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Page flow */}
            <SectionTitle>Page Flow</SectionTitle>
            <View style={styles.row}>
              {(['paged', 'continuous'] as const).map((flow) => (
                <TouchableOpacity
                  key={flow}
                  style={[styles.flowBtn, settings.pageFlow === flow && styles.flowBtnActive]}
                  onPress={() => set('pageFlow', flow)}
                >
                  <Ionicons
                    name={flow === 'paged' ? 'layers-outline' : 'list-outline'}
                    size={18}
                    color={settings.pageFlow === flow ? COLORS.primary : COLORS.textMuted}
                  />
                  <Text
                    style={[
                      styles.flowBtnText,
                      settings.pageFlow === flow && styles.flowBtnTextActive,
                    ]}
                  >
                    {flow === 'paged' ? 'Paged' : 'Continuous'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* TTS section */}
            <SectionTitle>Read Aloud (AI)</SectionTitle>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Enable AI Read Aloud</Text>
              <Switch
                value={settings.ttsEnabled}
                onValueChange={(v) => set('ttsEnabled', v)}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
              />
            </View>

            {settings.ttsEnabled && (
              <>
                <Text style={styles.subLabel}>Voice</Text>
                <View style={styles.voiceRow}>
                  {ELEVENLABS_VOICES.map((v) => (
                    <TouchableOpacity
                      key={v.id}
                      style={[styles.voiceBtn, settings.ttsVoiceId === v.id && styles.voiceBtnActive]}
                      onPress={() => set('ttsVoiceId', v.id)}
                    >
                      <Text style={[styles.voiceName, settings.ttsVoiceId === v.id && { color: COLORS.primary }]}>
                        {v.name}
                      </Text>
                      <Text style={styles.voiceDesc} numberOfLines={1}>{v.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.subLabel}>Emotion Level: {Math.round(settings.ttsStyle * 100)}%</Text>
                <View style={styles.stepRow}>
                  {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((v) => (
                    <TouchableOpacity
                      key={v}
                      style={[styles.stepBtn, settings.ttsStyle === v && styles.stepBtnActive]}
                      onPress={() => set('ttsStyle', v)}
                    >
                      <Text style={[styles.stepText, settings.ttsStyle === v && styles.stepTextActive]}>
                        {Math.round(v * 100)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.subLabel}>Reading Speed: {settings.ttsSpeed}x</Text>
                <View style={styles.stepRow}>
                  {[0.7, 0.85, 1.0, 1.15, 1.3, 1.5].map((v) => (
                    <TouchableOpacity
                      key={v}
                      style={[styles.stepBtn, settings.ttsSpeed === v && styles.stepBtnActive]}
                      onPress={() => set('ttsSpeed', v)}
                    >
                      <Text style={[styles.stepText, settings.ttsSpeed === v && styles.stepTextActive]}>
                        {v}x
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <View style={{ height: 32 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function AlignIcon({ align, active }: { align: string; active: boolean }) {
  const color = active ? COLORS.primary : COLORS.textMuted;
  const lines = [
    align === 'center' ? [0.2, 0.8] : [0, 0.9],
    [0, 0.7],
    align === 'center' ? [0.15, 0.85] : align === 'right' ? [0.2, 1] : [0, 0.6],
    [0, align === 'justify' ? 0.9 : 0.5],
  ];
  return (
    <View style={styles.alignIconContainer}>
      {lines.map(([start, end], i) => (
        <View
          key={i}
          style={[
            styles.alignLine,
            {
              marginLeft: `${start * 100}%` as any,
              width: `${(end - start) * 100}%` as any,
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backdropPress: {
    flex: 1,
  },
  panel: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingTop: 8,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  content: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeBtn: {
    flex: 1,
    minWidth: 60,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  themeBtnActive: {
    borderColor: COLORS.primary,
  },
  themeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  themeCheck: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  fontBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  fontBtnActive: {
    borderColor: COLORS.primary,
  },
  fontBtnText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  fontBtnTextActive: {
    color: COLORS.text,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sliderLabel: {
    fontSize: 14,
    color: COLORS.textMuted,
    width: 20,
    textAlign: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  stepBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceElevated,
    minWidth: 40,
    alignItems: 'center',
  },
  stepBtnActive: {
    backgroundColor: COLORS.primary,
  },
  stepText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  stepTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  alignBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  alignBtnActive: {
    borderColor: COLORS.primary,
  },
  alignIconContainer: {
    width: 28,
    height: 28,
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  alignLine: {
    height: 2.5,
    borderRadius: 1.5,
  },
  flowBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  flowBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}18`,
  },
  flowBtnText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  flowBtnTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  switchLabel: {
    fontSize: 15,
    color: COLORS.text,
  },
  subLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 14,
    marginBottom: 8,
  },
  voiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  voiceBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1.5,
    borderColor: 'transparent',
    minWidth: '30%',
  },
  voiceBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}18`,
  },
  voiceName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  voiceDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
