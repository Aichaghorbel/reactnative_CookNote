import React, { ComponentProps, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Input, Text } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = ComponentProps<typeof Input>;

export function PasswordInput(props: Props) {
  const [visible, setVisible] = useState(false);
  const { colors, spacing } = useTheme();

  return (
    <View>
      <Input
        {...props}
        secureTextEntry={!visible}
        style={[styles.input, props.style]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        onPress={() => setVisible(current => !current)}
        style={[styles.toggle, { right: spacing.md }]}
      >
        <Text variant="caption" style={[styles.toggleText, { color: colors.primary }]}>
          {visible ? 'Masquer' : 'Afficher'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    paddingRight: 80,
  },
  toggle: {
    position: 'absolute',
    top: 0,
    height: 48,
    justifyContent: 'center',
  },
  toggleText: {
    fontWeight: '600',
  },
});