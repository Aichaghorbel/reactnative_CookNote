import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation';
import { ThemeProvider } from '@/theme';

function App() {
  // TEMPORAIRE : false = flux public. Mettre true pour tester le flux privé.
  const isAuthenticated = false;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator isAuthenticated={isAuthenticated} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;