import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../modules/common/utils/i18n';
import "../global.css";
import Toast from 'react-native-toast-message';
import { toastConfig } from '@/components/common/toast';
import { ContextMenuProvider } from '@/components/common/context-menu/provider';
import * as SystemUI from 'expo-system-ui';
import { BG_DARK } from '@/modules/common/consts/colors';
import { useEffect } from 'react';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';

const queryClient = new QueryClient();

SystemUI.setBackgroundColorAsync(BG_DARK);

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: BG_DARK
  }
}


export default function RootLayout() {

  useEffect(() => {
    SystemUI.getBackgroundColorAsync().then(color => console.log({ color }))
  }, []);

  return (
    <GestureHandlerRootView>
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <ContextMenuProvider>
            <ThemeProvider value={theme}>
              <Stack initialRouteName='unauth' screenOptions={{ headerShown: false }}>
                <Stack.Screen name="unauth" />
                <Stack.Screen name="auth" />
                <Stack.Screen name="+not-found" />
              </Stack>
            </ThemeProvider>
          </ContextMenuProvider>
          <Toast position="bottom" config={toastConfig} />
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
