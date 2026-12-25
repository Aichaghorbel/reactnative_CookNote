import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from '@/components/atoms';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import type { RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';

export function ProfileScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Profile'>) {
  const { mode, setMode, colors, spacing } = useTheme();
  const logout = useAuthStore(s => s.logout);

  return (
    <AppLayout
      header={<Header title="Profil" onBack={() => navigation.goBack()} />}
      safeBottom
    >
      <View style={[styles.row, { paddingVertical: spacing.sm }]}>
        <Text>Mode sombre</Text>
        <Switch
          accessibilityRole="switch"
          accessibilityLabel="Mode sombre"
          value={mode === 'dark'}
          onValueChange={isDark => setMode(isDark ? 'dark' : 'light')}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>
      <Text variant="caption" muted>
        Le choix est conservé après redémarrage.
      </Text>
      <Button
        variant="secondary"
        title="Scanner un QR code"
        onPress={() => navigation.navigate('Scan')}
      />
      <Button variant="ghost" title="Se déconnecter" onPress={logout} />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});