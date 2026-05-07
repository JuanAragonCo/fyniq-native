import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../modules/common/utils/i18n';
import "../global.css";
import { View } from 'react-native';

const queryClient = new QueryClient();

export default function RootLayout() {

  return (
    <GestureHandlerRootView>
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <Stack initialRouteName='unauth' screenOptions={{ headerShown: false }}>
            <Stack.Screen name="unauth" />
            <Stack.Screen name="auth" />
            <Stack.Screen name="+not-found" />
          </Stack>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
