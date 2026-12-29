import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DialogHost } from '@/components/organisms/DialogHost';
import { useHydration } from '@/hooks/useHydration';
import { RootNavigator } from '@/navigation';
import { selectIsAuthenticated, useAuthStore } from '@/store/useAuthStore';
import { ThemeProvider } from '@/theme';

function App() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const hydrated = useHydration();

  if (!hydrated) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator isAuthenticated={isAuthenticated} />
        <DialogHost />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;