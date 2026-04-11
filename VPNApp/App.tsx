/**
 * ShieldVPN - Main Application Entry Point
 *
 * A military-grade VPN for iOS and Android.
 * Features: WireGuard, AES-256-GCM, Kill Switch, No-Log Policy,
 * Premium Subscriptions, 100+ servers in 60+ countries.
 */

import React, { useEffect, useCallback } from 'react';
import { StatusBar, LogBox } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import { store, persistor } from './src/store/store';
import AppNavigator from './src/navigation/AppNavigator';
import { Colors } from './src/constants/theme';
import { AdService } from './src/services/AdService';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// Suppress known warnings (third-party lib warnings)
LogBox.ignoreLogs([
  'Sending `onAnimatedValueUpdate`',
  'Non-serializable values were found in the navigation state',
]);

function AppContent() {
  const onLayoutRootView = useCallback(async () => {
    await SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    // Initialize Google Mobile Ads SDK + GDPR consent
    AdService.initialize();

    // Slight delay for smoother splash transition
    setTimeout(() => {
      SplashScreen.hideAsync();
    }, 500);
  }, []);

  return <AppNavigator />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.background }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <StatusBar
              barStyle="light-content"
              backgroundColor="transparent"
              translucent
            />
            <AppContent />
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
