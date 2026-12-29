import React, { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

type Props = {
  children: ReactNode;
  header?: ReactNode;
  scrollable?: boolean;
  safeBottom?: boolean;
};

export function AppLayout({ children, header, scrollable = false, safeBottom = false }: Props) {
  const { colors, mode, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const content = scrollable ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.scrollContent, { padding: spacing.md, gap: spacing.md }]}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, { padding: spacing.md, gap: spacing.md }]}>{children}</View>
  );

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        safeBottom ? { paddingBottom: insets.bottom } : styles.noPaddingBottom,
      ]}
    >
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      {header}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {content}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  noPaddingBottom: {
    paddingBottom: 0,
  },
});