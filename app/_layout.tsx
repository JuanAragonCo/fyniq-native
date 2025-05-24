import { Stack } from 'expo-router';


export default function RootLayout() {

  return (
    <Stack initialRouteName='unauth' screenOptions={{ headerShown: false }}>
      <Stack.Screen name="unauth" />
      <Stack.Screen name="auth" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
