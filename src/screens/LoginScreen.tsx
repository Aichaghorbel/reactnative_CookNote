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
import { validateEmail } from '@/utils/validators';

type Errors = { email?: string; password?: string };

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const { colors } = useTheme();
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
      password: password.length === 0 ? 'Le mot de passe est obligatoire.' : undefined,
    };
    setErrors(next);
    if (!next.email && !next.password) {
      login({ email, password });
    }
  };

  return (
    <AppLayout header={<Header title="Connexion" />} scrollable safeBottom>
      <FormField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <PasswordInput
        placeholder="Mot de passe"
        accessibilityLabel="Mot de passe"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoCapitalize="none"
        onSubmitEditing={submit}
      />
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      <Button title="Se connecter" onPress={submit} loading={status === 'loading'} />
      <Button
        variant="secondary"
        title="Créer un compte"
        onPress={() => navigation.navigate('Register')}
      />
    </AppLayout>
  );
}
