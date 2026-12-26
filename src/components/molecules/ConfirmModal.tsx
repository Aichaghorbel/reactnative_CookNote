import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Fenêtre de confirmation aux couleurs du thème (clair et sombre). */
export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      // Bouton retour d'Android : annule.
      onRequestClose={onCancel}
    >
      <View style={[styles.backdrop, { padding: spacing.lg }]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <Text variant="subtitle">{title}</Text>
          <Text muted>{message}</Text>
          <View style={[styles.actions, { gap: spacing.sm }]}>
            <Button
              variant="secondary"
              title="Annuler"
              onPress={onCancel}
              style={styles.button}
            />
            <Button
              variant="danger"
              title={confirmLabel}
              onPress={onConfirm}
              style={styles.button}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  card: { borderWidth: 1, elevation: 8 },
  actions: { flexDirection: 'row' },
  button: { flex: 1 },
});
