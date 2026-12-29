import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useHydration } from '@/hooks/useHydration';
import { RootNavigator } from '@/navigation';
import { selectIsAuthenticated, useAuthStore } from '@/store/useAuthStore';
import { ThemeProvider } from '@/theme';

function App() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const hydrated = useHydration();

  // Rien à afficher tant que la session n'est pas relue (bootsplash : tâche 6).
  if (!hydrated) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator isAuthenticated={isAuthenticated} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;