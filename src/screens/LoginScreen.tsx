import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { FormField, PasswordInput } from '@/components/molecules';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';
import { validateEmail } from '@/utils/validators';

type Errors = { email?: string; password?: string };

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const { status, error, login, resetStatus } = useAuthStore(
    useShallow(s => ({
      status: s.status,
      error: s.error,
      login: s.login,
      resetStatus: s.resetStatus,
    })),
  );

  // Efface l'erreur du store quand on quitte ou revient sur l'écran.
  useEffect(() => navigation.addListener('focus', resetStatus), [navigation, resetStatus]);

  const submit = () => {
    const next: Errors = {
      email: validateEmail(email) ?? undefined,
      password: password.length === 0 ? t.passwordRequired : undefined,
    };
    setErrors(next);
    if (!next.email && !next.password) {
      login({ email, password });
    }
  };

  return (
    <AppLayout scrollable safeBottom>
      <View style={[styles.hero, { gap: spacing.sm, paddingTop: spacing.xl }]}>
        <View
          style={[
            styles.logoBadge,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.border,
              borderRadius: radius.lg,
            },
          ]}
        >
          <Text style={styles.logoEmoji}>🍳</Text>
        </View>
        <Text variant="title" style={{ color: colors.primary }}>
          CookNote
        </Text>
        <Text variant="body" muted style={styles.subtitle}>
          {t.loginSubtitle}
        </Text>
      </View>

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
        <FormField
          label={t.emailLabel}
          placeholder="etudiant@exemple.com"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={{ gap: spacing.xs }}>
          <Text variant="caption" style={[styles.label, { color: colors.textMuted }]}>
            {t.passwordLabel}
          </Text>
          <PasswordInput
            placeholder={t.passwordPlaceholder}
            accessibilityLabel={t.passwordLabel}
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            autoCapitalize="none"
            onSubmitEditing={submit}
          />
        </View>
        {error ? (
          <Text variant="caption" style={[styles.errorText, { color: colors.danger }]}>
            {error}
          </Text>
        ) : null}
        <Button title={t.signIn} onPress={submit} loading={status === 'loading'} />
      </View>

      <View style={[styles.footer, { gap: spacing.sm }]}>
        <Text variant="caption" muted style={styles.footerText}>
          {t.noAccountYet}
        </Text>
        <Button
          variant="secondary"
          title={t.createAccount}
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  logoBadge: {
    width: 72,
    height: 72,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: {
    fontSize: 36,
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  label: {
    fontWeight: '600',
  },
  errorText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  footer: {
    marginTop: 4,
  },
  footerText: {
    textAlign: 'center',
  },
});
