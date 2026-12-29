import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { FormField, PasswordInput } from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTranslation } from '@/i18n';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirmation,
} from '@/utils/validators';

type Values = { name: string; email: string; password: string; confirmation: string };
type Field = keyof Values;

const INITIAL: Values = { name: '', email: '', password: '', confirmation: '' };

const validate = (values: Values): Partial<Record<Field, string>> => ({
  name: validateName(values.name) ?? undefined,
  email: validateEmail(values.email) ?? undefined,
  password: validatePassword(values.password) ?? undefined,
  confirmation:
    validatePasswordConfirmation(values.password, values.confirmation) ?? undefined,
});

export function RegisterScreen({
  navigation,
}: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const [values, setValues] = useState<Values>(INITIAL);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const { status, error, register, resetStatus } = useAuthStore(
    useShallow(s => ({
      status: s.status,
      error: s.error,
      register: s.register,
      resetStatus: s.resetStatus,
    })),
  );

  useEffect(() => resetStatus(), [resetStatus]);

  const errors = validate(values);

  /** Props communes : valeur, saisie, et erreur affichée après avoir quitté le champ. */
  const field = (name: Field) => ({
    value: values[name],
    onChangeText: (text: string) => setValues(current => ({ ...current, [name]: text })),
    onBlur: () => setTouched(current => ({ ...current, [name]: true })),
    error: touched[name] ? errors[name] : undefined,
  });

  const submit = () => {
    setTouched({ name: true, email: true, password: true, confirmation: true });
    if (Object.values(errors).every(message => message === undefined)) {
      register(values);
    }
  };

  return (
    <AppLayout
      header={<Header title={t.registerTitle} onBack={() => navigation.goBack()} />}
      scrollable
      safeBottom
    >
      <View style={{ gap: spacing.xs }}>
        <Text variant="title" style={{ color: colors.primary }}>
          {t.welcomeTitle}
        </Text>
        <Text variant="body" muted>
          {t.registerSubtitle}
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
          label={t.nameLabel}
          placeholder={t.namePlaceholder}
          autoCapitalize="words"
          {...field('name')}
        />
        <FormField
          label={t.emailLabel}
          placeholder="etudiant@exemple.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          {...field('email')}
        />
        <View style={{ gap: spacing.xs }}>
          <Text variant="caption" style={[styles.label, { color: colors.textMuted }]}>
            {t.passwordLabel}
          </Text>
          <PasswordInput
            placeholder={t.passwordMinHint}
            accessibilityLabel={t.passwordLabel}
            autoCapitalize="none"
            {...field('password')}
          />
        </View>
        <View style={{ gap: spacing.xs }}>
          <Text variant="caption" style={[styles.label, { color: colors.textMuted }]}>
            {t.confirmationLabel}
          </Text>
          <PasswordInput
            placeholder={t.confirmPasswordPlaceholder}
            accessibilityLabel={t.confirmPasswordPlaceholder}
            autoCapitalize="none"
            onSubmitEditing={submit}
            {...field('confirmation')}
          />
        </View>
        {error ? (
          <Text variant="caption" style={[styles.errorText, { color: colors.danger }]}>
            {error}
          </Text>
        ) : null}
        <Button title={t.signUp} onPress={submit} loading={status === 'loading'} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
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
});
