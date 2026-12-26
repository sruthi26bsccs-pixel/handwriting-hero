import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { PracticeProvider } from './src/context/PracticeContext';
import RootNavigator from './src/navigation/RootNavigator';
import theme from './src/theme/theme';

/**
 * Handwriting Hero — App Entry Point.
 * Standalone child-friendly handwriting practice app for Android tablets, phones, and web preview.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PracticeProvider>
          <StatusBar style="dark" backgroundColor={theme.colors.background} />
          <RootNavigator />
        </PracticeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
