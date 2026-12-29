import React, { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { Text } from '@/components/atoms';
import { SegmentedControl, type SegmentOption } from '@/components/molecules';
import { useTranslation } from '@/i18n';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme, type ThemeMode } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/** Fenêtre de paramètres : thème clair/sombre et mode de simulation d'erreurs. */
export function SettingsModal({ visible, onClose }: Props) {
  const { mode, setMode, colors, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { simulateErrors, setSimulateErrors } = useSettingsStore(
    useShallow(s => ({
      simulateErrors: s.simulateErrors,
      setSimulateErrors: s.setSimulateErrors,
    })),
  );

  const themeOptions = useMemo<readonly SegmentOption<ThemeMode>[]>(
    () => [
      { value: 'light', label: `☀️ ${t.light}` },
      { value: 'dark', label: `🌙 ${t.dark}` },
    ],
    [t.dark, t.light],
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.backdrop]}
          accessibilityLabel={t.close}
          onPress={onClose}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius.lg + 6,
              borderTopRightRadius: radius.lg + 6,
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.sm + 2,
              paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.md,
              gap: spacing.lg,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View
            style={[
              styles.header,
              { borderBottomColor: colors.border, paddingBottom: spacing.sm },
            ]}
          >
            <Text variant="title">{`⚙️ ${t.settings}`}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.close}
              hitSlop={8}
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: colors.background,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[styles.closeIcon, { color: colors.text }]}>×</Text>
            </Pressable>
          </View>

          <View style={{ gap: spacing.sm }}>
            <Text variant="subtitle">{t.theme}</Text>
            <SegmentedControl
              options={themeOptions}
              value={mode}
              onChange={setMode}
            />
          </View>

          <View
            style={[
              styles.devRow,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: radius.md,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm + 2,
              },
            ]}
          >
            <View style={styles.devText}>
              <Text variant="caption" style={styles.devTitle}>
                Simuler des erreurs
              </Text>
              <Text variant="caption" muted>
                1 requête catalogue sur 3 échoue (démo / Réessayer).
              </Text>
            </View>
            <Switch
              accessibilityLabel="Simuler des erreurs"
              value={simulateErrors}
              onValueChange={setSimulateErrors}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={simulateErrors ? colors.onPrimary : colors.surface}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  sheet: {
    elevation: 16,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 24,
    marginTop: -2,
  },
  devRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    gap: 12,
  },
  devText: {
    flex: 1,
    gap: 2,
  },
  devTitle: {
    fontWeight: '600',
  },
});
