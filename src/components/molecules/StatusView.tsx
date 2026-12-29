import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Spinner, Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';

type Props =
  | { kind: 'loading'; message?: string }
  | { kind: 'empty'; message: string }
  | { kind: 'error'; message: string; onRetry: () => void };

export function StatusView(props: Props) {
  const { colors, spacing } = useTheme();
  const { t } = useTranslation();

  if (props.kind === 'loading') {
    return <Spinner label={props.message ?? t.loading} />;
  }

  if (props.kind === 'empty') {
    return (
      <View style={[styles.box, { padding: spacing.md }]}>
        <Text muted>{props.message}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.box, { gap: spacing.sm, padding: spacing.md }]}>
      <Text style={[styles.errorText, { color: colors.danger }]}>{props.message}</Text>
      <Button variant="secondary" title={t.retry} onPress={props.onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    textAlign: 'center',
  },
});