import React, { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { FormField, PasswordInput } from '@/components/molecules';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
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
  const { colors } = useTheme();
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
      header={<Header title="Inscription" onBack={() => navigation.goBack()} />}
      scrollable
      safeBottom
    >
      <FormField label="Nom" autoCapitalize="words" {...field('name')} />
      <FormField
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        {...field('email')}
      />
      <PasswordInput
        placeholder="Mot de passe (8 caractères minimum)"
        accessibilityLabel="Mot de passe"
        autoCapitalize="none"
        {...field('password')}
      />
      <PasswordInput
        placeholder="Confirmer le mot de passe"
        accessibilityLabel="Confirmer le mot de passe"
        autoCapitalize="none"
        onSubmitEditing={submit}
        {...field('confirmation')}
      />
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      <Button title="S'inscrire" onPress={submit} loading={status === 'loading'} />
    </AppLayout>
  );
}
