import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../modules/common/utils/i18n';
import "../global.css";
import Toast from 'react-native-toast-message';
import { toastConfig } from '@/components/common/toast';
import { ContextMenuProvider } from '@/components/common/context-menu/provider';

const queryClient = new QueryClient();

export default function RootLayout() {

  return (
    <GestureHandlerRootView>
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <ContextMenuProvider>
            <Stack initialRouteName='unauth' screenOptions={{ headerShown: false }}>
              <Stack.Screen name="unauth" />
              <Stack.Screen name="auth" />
              <Stack.Screen name="+not-found" />
            </Stack>
          </ContextMenuProvider>
          <Toast position="bottom" config={toastConfig} />
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
