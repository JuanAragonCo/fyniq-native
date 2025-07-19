import { Stack } from 'expo-router';
import "../global.css";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export default function RootLayout() {

  return (
    <QueryClientProvider client={queryClient}>
      <Stack initialRouteName='unauth' screenOptions={{ headerShown: false }}>
        <Stack.Screen name="unauth" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </QueryClientProvider>
  );
}
