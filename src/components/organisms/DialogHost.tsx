import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { useDialogStore, type DialogButton } from '@/store/useDialogStore';
import { useTheme } from '@/theme';

const variantOf = (button: DialogButton) => {
  if (button.style === 'destructive') {
    return 'danger';
  }
  return button.style === 'cancel' ? 'secondary' : 'primary';
};

/** Unique fenêtre de l'application, aux couleurs du thème (clair et sombre). */
export function DialogHost() {
  const { colors, spacing, radius } = useTheme();
  const { dialog, close } = useDialogStore(
    useShallow(s => ({ dialog: s.dialog, close: s.close })),
  );

  return (
    <Modal
      visible={dialog !== null}
      transparent
      animationType="fade"
      // Bouton retour d'Android : ferme sans rien faire.
      onRequestClose={close}
    >
      <View style={[styles.backdrop, { padding: spacing.lg }]}>
        {dialog ? (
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
            <Text variant="subtitle">{dialog.title}</Text>
            <Text muted>{dialog.message}</Text>
            <View style={[styles.actions, { gap: spacing.sm }]}>
              {dialog.buttons.map(button => (
                <Button
                  key={button.text}
                  variant={variantOf(button)}
                  title={button.text}
                  onPress={() => {
                    close();
                    button.onPress?.();
                  }}
                  style={styles.button}
                />
              ))}
            </View>
          </View>
        ) : null}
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
