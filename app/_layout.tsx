import { Stack } from 'expo-router';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../modules/common/utils/i18n';
import "../global.css";
import Toast from 'react-native-toast-message';
import { toastConfig } from '@/components/common/toast';
import { ContextMenuProvider } from '@/components/common/context-menu/provider';
import { ThemeScope } from '@/modules/common/theme/theme-scope';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { BundleUpdateManager } from '@/modules/bundle-update/bundle-update-manager';
import { useFonts } from 'expo-font';

const queryClient = new QueryClient();

export default function RootLayout() {
  useFonts({ Roboto: require('../assets/fonts/Roboto.ttf') });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (Platform.OS !== 'web') {
        focusManager.setFocused(status === 'active')
      }

    })

    return () => subscription.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeScope>
            <ContextMenuProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="auth" />
                <Stack.Screen name="unauth" />
                <Stack.Screen name="+not-found" />
              </Stack>
            </ContextMenuProvider>
            <BundleUpdateManager />
            <Toast position="bottom" config={toastConfig} />
          </ThemeScope>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
