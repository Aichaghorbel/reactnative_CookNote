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
  footer?: ReactNode;
  scrollable?: boolean;
  safeBottom?: boolean;
  noPadding?: boolean;
};

export function AppLayout({
  children,
  header,
  footer,
  scrollable = false,
  safeBottom = false,
  noPadding = false,
}: Props) {
  const { colors, mode, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const contentSpacing = noPadding ? undefined : { padding: spacing.md, gap: spacing.md };

  const content = scrollable ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, contentSpacing]}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, contentSpacing]}>{children}</View>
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
        {footer}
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