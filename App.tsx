import React, { Component, type ErrorInfo, type ReactNode, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DialogHost } from '@/components/organisms/DialogHost';
import { useHydration } from '@/hooks/useHydration';
import { RootNavigator } from '@/navigation';
import { selectIsAuthenticated, useAuthStore } from '@/store/useAuthStore';
import { ThemeProvider } from '@/theme';

type BoundaryState = { error: Error | null };

class StartupErrorBoundary extends Component<
  { children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    BootSplash.hide({ fade: true }).catch(() => undefined);
  }

  render() {
    if (this.state.error) {
      return (
        <ScrollView contentContainerStyle={styles.errorBox}>
          <Text style={styles.errorTitle}>Erreur au démarrage</Text>
          <Text style={styles.errorMsg}>{this.state.error.message}</Text>
          {this.state.error.stack ? (
            <View style={styles.stackBox}>
              <Text style={styles.stackText}>{this.state.error.stack}</Text>
            </View>
          ) : null}
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

function App() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const hydrated = useHydration();

  useEffect(() => {
    if (hydrated) {
      BootSplash.hide({ fade: true }).catch(() => undefined);
    }
  }, [hydrated]);

  if (!hydrated) {
    return null;
  }

  return (
    <StartupErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator isAuthenticated={isAuthenticated} />
          <DialogHost />
        </ThemeProvider>
      </SafeAreaProvider>
    </StartupErrorBoundary>
  );
}

const styles = StyleSheet.create({
  errorBox: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFF1F2',
    gap: 12,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#DC2626',
  },
  errorMsg: {
    fontSize: 15,
    color: '#0F172A',
  },
  stackBox: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  stackText: {
    fontSize: 11,
    color: '#475569',
  },
});

export default App;
