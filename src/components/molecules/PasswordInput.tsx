import React, { ComponentProps, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Input } from '@/components/atoms';
import { useTheme } from '@/theme';

type Props = ComponentProps<typeof Input>;

function EyeIcon({ visible, color }: { visible: boolean; color: string }) {
  return (
    <View style={styles.iconBox}>
      <View style={[styles.eyeOutline, { borderColor: color }]}>
        <View style={[styles.pupil, { backgroundColor: color }]} />
      </View>
      {!visible ? (
        <View style={[styles.slash, { backgroundColor: color }]} />
      ) : null}
    </View>
  );
}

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
        accessibilityLabel={
          visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
        }
        accessibilityState={{ selected: visible }}
        hitSlop={8}
        onPress={() => setVisible(current => !current)}
        style={({ pressed }) => [
          styles.toggle,
          { right: spacing.sm, opacity: pressed ? 0.65 : 1 },
        ]}
      >
        <EyeIcon
          visible={visible}
          color={visible ? colors.primary : colors.textMuted}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    paddingRight: 52,
  },
  toggle: {
    position: 'absolute',
    top: 0,
    width: 40,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    width: 24,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeOutline: {
    width: 22,
    height: 14,
    borderRadius: 11,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  slash: {
    position: 'absolute',
    width: 24,
    height: 2,
    borderRadius: 1,
    transform: [{ rotate: '-35deg' }],
  },
});