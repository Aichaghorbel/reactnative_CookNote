import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Input, Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export function SearchBar({ value, onChangeText, placeholder }: Props) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      <View style={styles.inputWrapper}>
        <View
          pointerEvents="none"
          style={[styles.leadingIcon, { left: spacing.sm + 6 }]}
        >
          <Text style={[styles.searchEmoji, { color: colors.textMuted }]}>
            🔍
          </Text>
        </View>
        <Input
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? t.searchPlaceholder}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel={t.searchFieldLabel}
          style={[
            styles.inputBase,
            {
              borderRadius: radius.lg,
              paddingLeft: 42,
              paddingRight: value.length > 0 ? 44 : spacing.md,
            },
          ]}
        />
        {value.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.clearSearchLabel}
            hitSlop={8}
            onPress={() => onChangeText('')}
            style={({ pressed }) => [
              styles.clearButton,
              {
                backgroundColor: colors.surfaceAlt,
                right: spacing.sm + 2,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[styles.clearIcon, { color: colors.primary }]}>×</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  leadingIcon: {
    position: 'absolute',
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchEmoji: {
    fontSize: 15,
    opacity: 0.75,
  },
  inputBase: {
    elevation: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  clearButton: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearIcon: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
    marginTop: -1,
  },
});